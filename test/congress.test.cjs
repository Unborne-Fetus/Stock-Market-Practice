'use strict';
const test = require('node:test'), assert = require('node:assert/strict');
const {readTrades, filtered} = require('../congress.js');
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
