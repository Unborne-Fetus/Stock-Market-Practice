'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const h=require('../history-events.js');
const at=s=>Date.parse(s+'T14:30:00Z');
test('large-move events use the reaction session and cannot explain an opposite move',()=>{
  const points=h.observations([[at('2026-12-04'),100],[at('2026-12-07'),89],[at('2026-12-08'),96]],'Consumer');
  const e=h.largeMoves(points,'TSLA','Consumer');
  assert.equal(e.length,2);assert.equal(e[0].date,'2026-12-07');assert.equal(e[0].event.direction,-1);
  assert.match(e[0].event.title,/merger talks/);assert.equal(e[1].event,null);
  assert.equal(h.largeMoves(h.observations([[at('2026-12-04'),100],[at('2026-12-07'),111]],'Consumer'),'TSLA','Consumer')[0].event,null);
  assert.equal(h.largeMoves(points,'AAPL','Consumer')[0].event,null);
});
test('one session per day, NY/UTC dates are handled and long gaps are not charted as daily moves',()=>{
  assert.equal(h.sessionDay(Date.parse('2026-11-03T01:20:00Z'),'Technology'),'2026-11-02');
  assert.equal(h.sessionDay(Date.parse('2026-11-03T01:20:00Z'),'Crypto'),'2026-11-03');
  const points=h.observations([[at('2026-11-01'),10],[at('2026-11-01')+2000,15],[at('2026-11-10'),25]],'Funds');
  assert.equal(points.length,2);assert.equal(points[0].value,15);assert.equal(h.largeMoves(points,'SPY','Funds').length,0);
});
test('recorded contexts have HTTPS sources and cannot double-label a stock session',()=>{
  const seen=new Set();
  assert.ok(h.records.length>=10);
  for(const {date,symbols,direction,title,source,context} of h.records){
    assert.match(date,/^\d{4}-\d\d-\d\d$/);assert.ok(direction===1||direction===-1);
    assert.ok(title.length>10);assert.match(source,/^https:\/\//);
    if(context)assert.match(context,/^https:\/\//);
    for(const sym of symbols){const key=sym+':'+date;assert.ok(!seen.has(key),key);seen.add(key);}
  }
});
