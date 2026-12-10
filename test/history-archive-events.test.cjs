'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const {largeMoves,observations,records}=require('../history-events.js');

// Rounded closing-price changes verified on the app's own five-year archive.
const sessions=[
  ["2021-12-15","AMD","Stocks",8.04],
  ["2022-09-13","SPY","Funds",-4.35],
  ["2022-10-28","AAPL","Stocks",7.56],
  ["2023-02-23","NVDA","Stocks",14.02],
  ["2023-08-04","AAPL","Stocks",-4.8],
  ["2024-02-22","NVDA","Stocks",16.4],
  ["2024-12-18","SPY","Funds",-2.98],
  ["2025-02-11","KO","Stocks",4.73],
  ["2025-10-06","AMD","Stocks",23.71],
  ["2025-10-21","KO","Stocks",4.06],
];
test('older, actually charted stock moves have primary-source context across five years',()=>{
  for(const [date,ticker,kind,pct] of sessions){
    const end=Date.parse(date+'T20:00:00Z');
    const matched=largeMoves(observations([[end-86400000,100],[end,100+pct]],kind),ticker,kind)[0].event;
    assert.equal(matched.date,date);
    assert.ok(matched.symbols.includes(ticker));
    assert.equal(matched.direction,Math.sign(pct));
    assert.match(matched.source,/^https:\/\//);
  }
  assert.equal(new Set(sessions.map(([date])=>date.slice(0,4))).size,5);
});
test('the same historic dates do not assign context to opposite price moves',()=>{
  const end=Date.parse('2025-10-06T20:00:00Z');
  const [move]=largeMoves(observations([[end-86400000,100],[end,90]],'Stocks'),'AMD','Stocks');
  assert.equal(move.event,null);
});
