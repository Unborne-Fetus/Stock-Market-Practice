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

test('featured dates retain the selection, favor sources, spread out and keep years',()=>{
  const moves=[
    {index:1,date:'2023-01-05',percent:7},
    {index:2,date:'2023-01-06',percent:30},
    {index:3,date:'2023-05-05',percent:-11},
    {index:4,date:'2023-09-10',percent:14},
    {index:5,date:'2023-10-05',percent:6,event:{source:'https://example.com'}},
    {index:6,date:'2023-12-07',percent:-5,event:{source:'https://example.com'}}
  ];
  const featured=h.featuredMoves(moves,1,'2023-01-01','2023-12-31');
  assert.deepEqual(featured.map(m=>m.index),[1,3,5,6]);
  assert.equal(moves.length,6);
  assert.equal(h.formatDay(featured[0].date),'Jan 5, 2023');
});

test('history view keeps cards and markers in sync when expanding and filtering',()=>{
  const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
  const make=()=>({
    attrs:{},children:[],dataset:{},hidden:false,classList:{toggle(){}},
    setAttribute(key,value){this.attrs[key]=value},getAttribute(key){return this.attrs[key]},
    toggleAttribute(key,on){if(key==='hidden')this.hidden=on},
    append(...nodes){for(const n of nodes){n.parent=this;this.children.push(n)}},
    replaceChildren(){this.children=[]},cloneNode(){return make()},addEventListener(type,cb){this[type]=cb},
    remove(){this.parent.children=this.parent.children.filter(n=>n!==this)}
  });
  const ids=new Map();
  const doc={getElementById(id){if(!ids.has(id))ids.set(id,make());return ids.get(id)},
    createElement:make,createElementNS:make,createTextNode:make};
  const vmContext=vm.createContext({document:doc,window:{StockHistoryEvents:h,matchMedia:()=>({matches:true})}});
  vm.runInContext(fs.readFileSync(path.join(__dirname,'..','app.js'),'utf8').replace(/\nboot\(\);\s*$/,'')
    +'\nplotGeometry=()=>({x:()=>10,y:()=>10}); globalThis.renderMoves=renderHistoryMoves;',vmContext);
  const observed=Array.from({length:8},(_,i)=>({date:'2025-0'+(i+1)+'-01',value:10+i}));
  const moves=observed.slice(1).map(({date},i)=>({date,index:i+1,percent:6+i,
    event:i%2?null:{title:'Source',source:'https://example.com'}}));
  vmContext.renderMoves(observed,moves,'Technology');
  const list=ids.get('history-move-list'),chart=ids.get('historyChart'),all=ids.get('history-move-toggle');
  const visible=el=>el.children.filter(card=>!card.hidden);
  assert.equal(visible(list).length,4);
  assert.equal(visible(chart).length,4);
  assert.match(visible(list)[0].children[0].textContent,/, 2025$/);
  all.onclick();
  assert.equal(visible(list).length,7);
  assert.equal(visible(chart).length,7);
  ids.get('history-move-evidence').onclick();
  assert.equal(visible(list).length,4);
  assert.equal(visible(chart).length,4);
  assert.ok(visible(list).every(card=>card.dataset.sourced==='true'));
});
