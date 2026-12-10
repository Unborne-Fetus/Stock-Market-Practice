const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const source=fs.readFileSync(path.join(__dirname,'..','app.js'),'utf8').replace(/\nboot\(\);\s*$/,'');
function engine(){const ctx=vm.createContext({Date,Intl,console,document:{getElementById:()=>({})}});vm.runInContext(source+'\n globalThis.engine={K,matchingAssets,stockQuote,eligible,quoteLabel,cfg,validate,order,orderOptions,holdingPerformance,value,active,load,set:(state,quotes)=>{s=state;q=quotes},get:()=>s};',ctx);return ctx.engine}
const config={style:'manual',ratio:80,mono:'BTC',auto:'hold'};
function state(){return {initial:1000,cash:1000,start:Date.now(),config,holdings:{},last:{},trades:[],history:[]}}
test('manual mode is the only default and auto execution is absent',()=>{const e=engine();assert.equal(e.cfg().style,'manual');assert.doesNotMatch(source,/\bfunction rebalance\s*\(|\brebalance\s*\(\s*\)/);});
test('manual orders use fractional holdings and fees, reject stale quotes and overspending',()=>{const e=engine(),s=state();e.set(s,{BTC:{price:100,time:Date.now()}});e.order('BTC','buy',100,'test');assert.ok(Math.abs(s.cash-900)<1e-8);assert.ok(s.holdings.BTC<1);assert.ok(e.value()<1000);e.order('BTC','sell',1000,'test');assert.equal(s.holdings.BTC,0);assert.ok(s.cash<1000);e.order('BTC','buy',5000,'test');assert.ok(s.cash>=0&&s.cash<1e-8);e.set(s,{BTC:{price:100,time:Date.now()-3600000}});assert.throws(()=>e.order('BTC','buy',10,'test'),/fresh quote/)});
test('no orders after the 30-day window',()=>{let e=engine(),s=state();s.start-=31*86400000;e.set(s,{BTC:{price:100,time:Date.now()}});assert.equal(e.active(),false);assert.throws(()=>e.order('BTC','buy',10,'test'))});
test('valid save loads, invalid values rejected',()=>{let e=engine(),s=state();assert.ok(e.validate({version:1,theme:'dark',state:s}));assert.throws(()=>e.validate({version:1,theme:'dark',state:{...s,cash:-1}}));assert.throws(()=>e.validate({version:1,theme:'dark',state:{...s,holdings:{BAD:3}}}))});
test('legacy automatic save is still accepted for migration',()=>{const e=engine(),s=state();s.config={style:'ratio',ratio:80,mono:'BTC',auto:'daily'};s.holdings.BTC=0.25;s.cash=975;s.last.BTC={price:100,time:Date.now()};assert.ok(e.validate({version:1,theme:'light',state:s}));assert.match(source,/s\.config=cfg\(\);delete s\.rebalanced/);});
test('all five student tabs link to real panels, with no removed pages',()=>{const html=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8');const tabs=[...html.matchAll(/<a href="#page-([^"]+)" role="tab"/g)].map(m=>m[1]);assert.deepEqual(tabs,['trade','market','crypto','bonds','class']);for(const name of tabs)assert.ok(html.includes('id="page-'+name+'"'));assert.doesNotMatch(html,/id="page-(bot|settings)"/);});

test('quote labels distinguish possibly delayed stocks, crypto, old and unavailable data',()=>{
  const e=engine(),now=Date.UTC(2026,0,5,15,30),x={price:100,time:now-60000};
  assert.equal(e.quoteLabel('KO',x,now),'May be delayed');
  assert.equal(e.quoteLabel('BND',x,now),'May be delayed');
  assert.equal(e.quoteLabel('BTC',x,now),'Latest from Coinbase');
  assert.equal(e.quoteLabel('BTC',{...x,time:now-900001},now),'Last known price');
  assert.equal(e.quoteLabel('KO',{...x,time:now-900001},now),'Last known price');
  assert.equal(e.quoteLabel('KO',undefined,now),'No quote');
});

test('expanded catalog is searchable and separates bonds and crypto',()=>{let e=engine();assert.equal(e.K.length,96);assert.ok(e.matchingAssets('coca-cola').includes('KO'));assert.ok(e.matchingAssets('','Healthcare').includes('JNJ'));assert.equal(e.matchingAssets('','Crypto').length,10);assert.equal(e.matchingAssets('','Bonds').length,11);assert.ok(e.matchingAssets('inflation','Bonds').includes('TIP'));assert.equal(e.matchingAssets('zz-not-an-asset').length,0)});
test('empty market feed never produces fabricated quotes',()=>{let e=engine();assert.throws(()=>e.stockQuote({quotes:{}},'KO'),/Price unavailable/);let x=e.stockQuote({quotes:{KO:{price:10,time:Date.now(),change:1}}},'KO');assert.equal(x.price,10)});

test('daily IEX references retain source timestamps and are eligible only while recent',()=>{let e=engine(),now=Date.now(),s=state();let x=e.stockQuote({source:'IEX HIST',quotes:{KO:{price:50,time:now-86400000,reference:true}}},'KO');assert.equal(x.source,'IEX HIST');assert.equal(e.quoteLabel('KO',x,now),'IEX daily reference');e.set(s,{KO:x});assert.equal(e.eligible('KO'),true);e.set(s,{KO:{...x,time:now-6*86400000}});assert.equal(e.eligible('KO'),false);});

test('real reported stock prices support fractional practice buys and sells after close',()=>{
  const e=engine(),session=state(),stamp=Date.now()-86400000;
  const quote=e.stockQuote({source:'Yahoo Finance',quotes:{AAPL:{price:200,time:stamp,change:2,reference:true}}},'AAPL');
  e.set(session,{AAPL:quote});
  assert.equal(e.eligible('AAPL'),true);
  assert.equal(e.quoteLabel('AAPL',quote),'Last reported market price');
  e.order('AAPL','buy',100,'Manual');
  assert.ok(Math.abs(session.cash-900)<1e-8);
  assert.ok(session.holdings.AAPL>0&&session.holdings.AAPL<0.5);
  assert.equal(session.trades[0].quotePrice,200);
  assert.equal(session.trades[0].quoteTime,stamp);
  assert.equal(session.trades[0].source,'Yahoo Finance');
  e.order('AAPL','sell',100,'Manual');
  assert.equal(session.holdings.AAPL,0);
  assert.ok(session.cash>999&&session.cash<1000);
});
test('outdated, future and untrusted references never fill practice stock orders',()=>{
  const e=engine(),session=state(),now=Date.now();
  for(const quote of [
    {price:200,time:now-6*86400000,source:'Yahoo Finance',reference:true},
    {price:200,time:now+120000,source:'Yahoo Finance',reference:true},
    {price:200,time:now-86400000,source:'Unknown',reference:true}
  ]){
    e.set(session,{AAPL:quote});
    assert.equal(e.eligible('AAPL'),false);
    assert.throws(()=>e.order('AAPL','buy',100,'Manual'),/recent reported/);
  }
  assert.equal(session.cash,1000);assert.equal(session.trades.length,0);
  assert.throws(()=>e.stockQuote({quotes:{AAPL:{price:100,time:now+120000}}},'AAPL'),/unavailable/);
});
test('new stock trades survive the existing save format',()=>{
  const e=engine(),session=state();
  e.set(session,{SPY:{price:500,time:Date.now()-86400000,source:'Yahoo Finance',reference:true}});
  e.order('SPY','buy',25,'Manual');
  const saved=JSON.parse(JSON.stringify({version:1,theme:'light',state:session}));
  assert.ok(e.validate(saved));assert.equal(saved.state.trades[0].source,'Yahoo Finance');
});

test('adjacent buy and sell controls are independently enabled and replace the side selector',()=>{
  const e=engine(),s=state(),html=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8');
  assert.match(html,/class="order-actions[^"]*"[^>]*><button[^>]*id="trade"[^>]*>Practice buy<\/button><button[^>]*id="sell-trade"[^>]*>Practice sell/);
  assert.doesNotMatch(html,/id="side"/);
  e.set(s,{BTC:{price:100,time:Date.now()}});
  assert.equal(e.orderOptions('BTC',25).buy,true);
  assert.equal(e.orderOptions('BTC',25).sell,false);
  e.order('BTC','buy',100,'test');
  assert.equal(e.orderOptions('BTC',25).sell,true);
  assert.equal(e.orderOptions('BTC',0).buy,false);
  assert.equal(e.orderOptions('ETH',25).sell,false);
  s.cash=0;
  assert.equal(e.orderOptions('BTC',25).buy,false);
  assert.equal(e.orderOptions('BTC',25).sell,true);
});

test('reset practice confirms first and preserves separate class storage',()=>{
  const writes=[];
  const store=new Map([['smp-class-code-v2','class-membership'],['smp-class-results-v2','class-cache']]);
  let accept=false,focused=false;
  const ctx=vm.createContext({Date,Intl,console,window:{confirm:()=>accept},document:{getElementById:()=>({focus(){focused=true}})},
    localStorage:{setItem(k,v){writes.push(k);store.set(k,v)}}});
  vm.runInContext(source+'\nrender=()=>{}; globalThis.resetCase={init:(state)=>{s=state;theme="dark"},resetPractice,state:()=>s};',ctx);
  ctx.resetCase.init(state());
  assert.equal(ctx.resetCase.resetPractice(),false);assert.ok(ctx.resetCase.state());assert.deepEqual(writes,[]);
  accept=true;assert.equal(ctx.resetCase.resetPractice(),true);assert.equal(ctx.resetCase.state(),null);
  assert.deepEqual(writes,['smp-v1']);assert.equal(focused,true);
  assert.deepEqual(JSON.parse(store.get('smp-v1')),{version:1,theme:'dark',state:null});
  assert.equal(store.get('smp-class-code-v2'),'class-membership');assert.equal(store.get('smp-class-results-v2'),'class-cache');
});


test('position gain uses average cost and purchase fees after a partial sale',()=>{
  const {holdingPerformance}=engine();
  const session={holdings:{AMD:2.25},trades:[
    {symbol:'AMD',side:'buy',qty:2,fill:100,fee:2},
    {symbol:'AMD',side:'buy',qty:1,fill:160,fee:1},
    {symbol:'AMD',side:'sell',qty:.75,fill:190,fee:3},
    {symbol:'NVDA',side:'buy',qty:1,fill:500,fee:5}
  ]};
  const result=holdingPerformance(session,'AMD',{price:150});
  assert.equal(result.quantity,2.25);
  assert.equal(result.worth,337.5);
  assert.equal(result.basis,272.25);
  assert.equal(result.average,121);
  assert.equal(result.gain,65.25);
  assert.ok(Math.abs(result.percent-23.96694214876)<1e-10);
  assert.equal(holdingPerformance(session,'AMD',{price:100}).gain,-47.25);
});

test('position details do not invent prices or costs for incomplete older saves',()=>{
  const {holdingPerformance}=engine();
  const session={holdings:{KO:2},trades:[]};
  assert.equal(holdingPerformance(session,'KO',{price:75}).worth,150);
  assert.equal(holdingPerformance(session,'KO',{price:75}).gain,null);
  assert.equal(holdingPerformance(session,'KO',undefined).worth,null);
  assert.equal(holdingPerformance(session,'AAPL',{price:75}),null);
  session.trades=[{symbol:'KO',side:'buy',qty:2,fill:50,fee:1}];
  assert.equal(holdingPerformance(session,'KO',undefined).basis,101);
  assert.equal(holdingPerformance(session,'KO',undefined).gain,null);
});

test('investment rows expose paid and current worth, direction, and hover or tap details',()=>{
  const byId=new Map();
  function element(tag){
    return {tag,hidden:false,children:[],attrs:{},style:{},events:{},offsetWidth:260,offsetHeight:120,
      append(...nodes){for(const node of nodes){node.parent=this;this.children.push(node)}},
      replaceChildren(...nodes){this.children=[];this.append(...nodes)},
      get lastElementChild(){return this.children.at(-1)},
      setAttribute(k,v){this.attrs[k]=v},removeAttribute(k){delete this.attrs[k]},
      addEventListener(k,v){this.events[k]=v},matches(){return false},
      closest(selector){return this.tag===selector?this:this.parent?.closest(selector)},
      getBoundingClientRect(){return {left:15,top:480,bottom:505}}
    };
  }
  const getElementById=id=>{if(!byId.has(id))byId.set(id,Object.assign(element('div'),{id}));return byId.get(id)};
  const document={getElementById,createElement:element,createElementNS:(ns,tag)=>Object.assign(element(tag),{namespaceURI:ns})};
  const ctx=vm.createContext({console,document,setTimeout:()=>0,clearTimeout:()=>{},window:{innerWidth:320,innerHeight:570}});
  vm.runInContext(source+"\nchart=()=>{};globalThis.run=(session,quotes)=>{s=session;q=quotes;renderHoldings()};",ctx);
  const last={AMD:{price:125,time:1000},NVDA:{price:80,time:1000}};
  ctx.run({ended:1000,holdings:{AMD:2,NVDA:1},last,trades:[
    {symbol:'AMD',side:'buy',qty:2,fill:100,fee:2},{symbol:'NVDA',side:'buy',qty:1,fill:100,fee:1}
  ]},{AMD:{price:1000,time:2000}});
  const [amd,nvda]=getElementById('holdings').children,tip=getElementById('holding-performance');
  assert.equal(amd.children[2].textContent,'$202.00');
  assert.equal(amd.children[3].textContent,'$250.00');
  assert.equal(amd.lastElementChild.children[0].children[0].attrs.class,'chart-trace chart-gain');
  assert.equal(nvda.lastElementChild.children[0].children[0].attrs.class,'chart-trace chart-loss');
  amd.events.pointerenter({pointerType:'mouse'});
  assert.equal(tip.hidden,false);
  assert.match(tip.children[1].textContent,/\+\$48\.00 \(\+23\.76%\)/);
  assert.equal(tip.style.top,'355px');
  amd.events.pointerleave();
  assert.equal(tip.hidden,true);
  const button=nvda.children[0].children[0];
  button.events.click();
  assert.equal(button.attrs['aria-expanded'],'true');
  assert.match(tip.children[1].textContent,/-\$21\.00 \(-20\.79%\)/);
  button.events.click();
  assert.equal(tip.hidden,true);
});


test('portfolio chart switches to the selected asset and ignores out-of-order responses',async()=>{
  const responses=new Map(),elements=new Map();let tick,trace=null;
  const window={StockHistoryEvents:{formatDay:d=>d}};
  const document={getElementById(id){
    if(!elements.has(id))elements.set(id,{setAttribute(k,v){this[k]=v}});
    return elements.get(id);
  }};
  const ctx=vm.createContext({document,window,setTimeout:cb=>{tick=cb},clearTimeout:()=>{},setTrace:x=>{trace=JSON.parse(JSON.stringify(x))},
    fetchHolding:key=>new Promise((res,rej)=>responses.set(key,[res,rej]))});
  vm.runInContext(source+"\nchart=(_,series)=>setTrace(series);holdingPriceHistory=fetchHolding;s={history:[{value:50,bench:55},{value:61,bench:58}]};globalThis.preview=showHoldingChart;globalThis.restore=stopHoldingChart;",ctx);
  const caption=document.getElementById('portfolio-chart-caption'),benchmark=document.getElementById('portfolio-benchmark');
  ctx.preview('AMD');const amd=tick();
  assert.equal(benchmark.hidden,true);
  assert.match(caption.textContent,/AMD.*Loading/);
  ctx.preview('NVDA');const nvda=tick();
  responses.get('NVDA')[0]([{date:'2026-11-30',value:100},{date:'2026-12-01',value:90}]);await nvda;
  assert.deepEqual(trace,[[100,90]]);
  assert.match(caption.textContent,/NVDA.*-10\.00%/);
  responses.get('AMD')[0]([{date:'2026-11-30',value:20},{date:'2026-12-01',value:30}]);await amd;
  assert.deepEqual(trace,[[100,90]]);
  ctx.restore();
  assert.deepEqual(trace,[[50,61],[55,58]]);
  assert.equal(caption.textContent,'Total portfolio value');
  assert.equal(benchmark.hidden,false);
  ctx.preview('KO');const ko=tick();
  responses.get('KO')[1](new Error('offline'));await ko;
  assert.deepEqual(trace,[]);
  assert.match(caption.textContent,/KO.*unavailable/);
});

test('hover history shows recent real daily prices, uses the archive when needed, and shares requests',async()=>{
  const history=require('../history-events.js'),now=Date.UTC(2026,11,10,20),day=86400000;
  const ctx=vm.createContext({window:{StockHistoryEvents:history},Date,document:{getElementById:()=>({})},
    fakeFeed:async()=>({history:{AMD:[[now-2*day,95],[now-3*day,100],[now-day,98],[now+day,800],[now-40*day,1000]],KO:[[now-35*day,32]]}}),
    archive:async key=>{assert.equal(key,'KO');return [[now-8*day,62],[now-9*day,60]]},
    coin:async url=>{assert.match(url,/BTC-USD\/candles/);return [[(now-day)/1000,0,0,0,92000],null,[(now-2*day)/1000,0,0,0,90000]]}
  });
  vm.runInContext(source+'\nmarketFeed=fakeFeed;longHistory=archive;get=coin;globalThis.preview=holdingPriceHistory;',ctx);
  const amd=ctx.preview('AMD',now);
  assert.equal(amd,ctx.preview('AMD',now+1000));
  assert.deepEqual(Array.from(await amd,p=>p.value),[100,95,98]);
  assert.deepEqual(Array.from(await ctx.preview('KO',now),p=>p.value),[60,62]);
  assert.deepEqual(Array.from(await ctx.preview('BTC',now),p=>p.value),[90000,92000]);
});
