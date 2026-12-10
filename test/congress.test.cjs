'use strict';
const test = require('node:test'), assert = require('node:assert/strict');
const {readTrades, filtered, groupByMember, tradeBreakdown} = require('../congress.js');
const snapshot = require('../congress-data.json');

test('the dated sample contains only linkable official filings and keeps non-identical dates', () => {
  const trades = readTrades(snapshot);
  assert.equal(trades.length, snapshot.trades.length);
  assert.ok(trades.length >= 10);
  assert.ok(trades.some(t => t.tradeDate !== t.filedDate));
  assert.ok(trades.some(t => t.holder === 'Spouse'));
  assert.ok(trades.every(t => new URL(t.source).origin === 'https://disclosures-clerk.house.gov'));
  assert.deepEqual(readTrades({...snapshot, trades:[{...trades[0], source:'javascript:alert(1)'}]}), []);
});

test('find stock and member together; sales include partial sales', () => {
  const trades = readTrades(snapshot);
  const sale = trades.find(t => t.action === 'Partial sale');
  assert.ok(sale);
  assert.ok(filtered(trades, sale.ticker.toLowerCase()+' '+sale.member.split(' ')[0], 'Sell').includes(sale));
  assert.ok(!filtered(trades, sale.ticker, 'Buy').includes(sale));
  assert.deepEqual(filtered(trades, 'non-existent-example-code', ''), []);
});

test('selected-chart ticker matches exactly and composes with query and action', () => {
  const trades = [
    {ticker:'CAT', asset:'Caterpillar', member:'Morgan Hill', district:'CA01', action:'Buy'},
    {ticker:'CAT', asset:'Caterpillar', member:'Jules Lane', district:'CA02', action:'Partial sale'},
    {ticker:'CATX', asset:'Catapult', member:'Morgan Hill', district:'CA01', action:'Buy'},
  ];
  assert.deepEqual(filtered(trades, 'morgan', '', 'CAT'), [trades[0]]);
  assert.deepEqual(filtered(trades, '', 'Sell', 'CAT'), [trades[1]]);
  assert.deepEqual(filtered(trades, 'morgan', '', ''), [trades[0], trades[2]]);
  assert.deepEqual(filtered(trades, '', '', 'MISSING'), []);
});

test('Salazar and McGuire each have one card, with the actual reported transactions intact', () => {
  const trades = readTrades(snapshot);
  const groups = groupByMember(trades);
  assert.equal(groups.flatMap(g => g.rows).length, trades.length);
  for (const [last, district, expected] of [
    ['Salazar', 'FL27', ['BEP', 'GLW', 'META', 'NVDA']],
    ['McGuire', 'VA05', ['AMZN', 'MSFT', 'AVGO', 'MU', 'NVDA']]
  ]) {
    const matching = groups.filter(g => g.member.includes(last) && g.district === district);
    assert.equal(matching.length, 1);
    const [group] = matching;
    assert.ok(expected.every(ticker => group.tickers.includes(ticker)));
    assert.equal(group.latestFiled, group.rows[0].filedDate);
    assert.deepEqual(group.rows, trades.filter(t => t.member === group.member && t.district === district));
    if (last === 'McGuire') assert.ok(group.rows.some(t => t.holder === 'Spouse'));
  }
});

test('group by name and district, and compute counts and filing dates from matching rows only', () => {
  const trades = readTrades(snapshot);
  const [match] = trades.filter(t => t.action === 'Partial sale');
  const groups = groupByMember([match, {...match, district:'AK00'}]);
  assert.equal(groups.length, 2);
  const scoped = groupByMember(filtered(trades, 'salazar', 'Sell', 'GLW'));
  assert.equal(scoped.length, 1);
  assert.deepEqual(scoped[0].tickers, ['GLW']);
  assert.ok(scoped[0].rows.every(t => t.ticker === 'GLW' && ['Sell', 'Partial sale'].includes(t.action)));
});

test('chart shows counts and relative bar widths, with partial sales included in Sell', () => {
  const trades = ['Buy', 'Buy', 'Buy', 'Buy', 'Partial sale'].map(action => ({action}));
  assert.deepEqual(tradeBreakdown(trades), [
    {action:'Buy', count:4, percent:80},
    {action:'Sell', count:1, percent:20}
  ]);
  assert.deepEqual(tradeBreakdown([{action:'Sell'}, {action:'Exchange'}]), [
    {action:'Buy', count:0, percent:0},
    {action:'Sell', count:1, percent:50},
    {action:'Exchange', count:1, percent:50}
  ]);
  assert.deepEqual(tradeBreakdown([]), [
    {action:'Buy', count:0, percent:0},
    {action:'Sell', count:0, percent:0}
  ]);
});

test('member breakdown uses only transactions matching all active filters', () => {
  const trades = readTrades(snapshot);
  const [group] = groupByMember(filtered(trades, 'salazar', 'Sell', 'GLW'));
  assert.ok(group);
  assert.deepEqual(tradeBreakdown(group.rows), [
    {action:'Buy', count:0, percent:0},
    {action:'Sell', count:group.rows.length, percent:100}
  ]);
});

const {amountRange, purchasesByTicker, ifHeldEstimate} = require('../congress.js');
test('purchase ranges group by ticker, sum both boundaries, and exclude sales and exchanges', () => {
  const buys = [
    {ticker:'AAPL', asset:'Apple', action:'Buy', amount:'$1,001 – $15,000', tradeDate:'2026-12-01'},
    {ticker:'AAPL', asset:'Apple', action:'Buy', amount:'$15,001 – $50,000', tradeDate:'2026-12-03'},
    {ticker:'AAPL', asset:'Apple', action:'Partial sale', amount:'$50,001 – $100,000', tradeDate:'2026-12-04'},
    {ticker:'BANK', asset:'Bank', action:'Buy', amount:'Over $50,000', tradeDate:'2026-12-04'},
    {ticker:'OTHER', asset:'Other', action:'Exchange', amount:'$1,001 – $15,000', tradeDate:'2026-12-01'}
  ];
  assert.equal(amountRange('$15,001 – $15,000'), null);
  assert.deepEqual(purchasesByTicker(buys).map(({ticker, low, high, complete, buys}) => [ticker, low, high, complete, buys.length]),
    [['AAPL',16002,65000,true,2],['BANK',0,0,false,1]]);
});

test('if-held bounds use the trade date close, correctly order losses, and exclude an in-progress session', () => {
  const close = (date, price) => [Date.parse(date + 'T14:30:00Z'), price];
  const buy = (date) => ({date, range:{low:1000, high:15000}});
  const history = [close('2026-12-01',100), close('2026-12-02',200), close('2026-12-03',150), close('2026-12-04',999)];
  const now = Date.parse('2026-12-04T16:00:00Z');
  const estimate = (...dates) => ifHeldEstimate({complete:true, buys:dates.map(buy)}, history, now);
  assert.deepEqual(estimate('2026-12-01'), {low:500, high:7500, latest:'2026-12-03'});
  assert.deepEqual(estimate('2026-12-02'), {low:-3750, high:-250, latest:'2026-12-03'});
  assert.deepEqual(estimate('2026-12-01','2026-12-02'), {low:-3250, high:7250, latest:'2026-12-03'});
  assert.equal(estimate('2026-11-30'), null);
  assert.equal(estimate('2026-12-04'), null);
  assert.equal(ifHeldEstimate({complete:true, buys:[buy('2026-12-02')]}, history, Date.parse('2026-12-20T16:00:00Z')), null);
});
