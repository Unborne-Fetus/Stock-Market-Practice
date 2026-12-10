const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const source=fs.readFileSync(path.join(__dirname,'..','app.js'),'utf8').replace(/\nboot\(\);\s*$/,'');
function engine(){const ctx=vm.createContext({Date,Intl,console,document:{getElementById:()=>({})}});vm.runInContext(source+'\n globalThis.engine={K,matchingAssets,stockQuote,eligible,quoteLabel,cfg,validate,order,orderOptions,value,active,load,set:(state,quotes)=>{s=state;q=quotes},get:()=>s};',ctx);return ctx.engine}
const config={style:'manual',ratio:80,mono:'BTC',auto:'hold'};
function state(){return {initial:1000,cash:1000,start:Date.now(),config,holdings:{},last:{},trades:[],history:[]}}
test('manual mode is the only default and auto execution is absent',()=>{const e=engine();assert.equal(e.cfg().style,'manual');assert.doesNotMatch(source,/\bfunction rebalance\s*\(|\brebalance\s*\(\s*\)/);});
test('manual orders use fractional holdings and fees, reject stale quotes and overspending',()=>{const e=engine(),s=state();e.set(s,{BTC:{price:100,time:Date.now()}});e.order('BTC','buy',100,'test');assert.ok(Math.abs(s.cash-900)<1e-8);assert.ok(s.holdings.BTC<1);assert.ok(e.value()<1000);e.order('BTC','sell',1000,'test');assert.equal(s.holdings.BTC,0);assert.ok(s.cash<1000);e.order('BTC','buy',5000,'test');assert.ok(s.cash>=0&&s.cash<1e-8);e.set(s,{BTC:{price:100,time:Date.now()-3600000}});assert.throws(()=>e.order('BTC','buy',10,'test'),/fresh quote/)});
test('no orders after the 30-day window',()=>{let e=engine(),s=state();s.start-=31*86400000;e.set(s,{BTC:{price:100,time:Date.now()}});assert.equal(e.active(),false);assert.throws(()=>e.order('BTC','buy',10,'test'))});
test('valid save loads, invalid values rejected',()=>{let e=engine(),s=state();assert.ok(e.validate({version:1,theme:'dark',state:s}));assert.throws(()=>e.validate({version:1,theme:'dark',state:{...s,cash:-1}}));assert.throws(()=>e.validate({version:1,theme:'dark',state:{...s,holdings:{BAD:3}}}))});
test('legacy automatic save is still accepted for migration',()=>{const e=engine(),s=state();s.config={style:'ratio',ratio:80,mono:'BTC',auto:'daily'};s.holdings.BTC=0.25;s.cash=975;s.last.BTC={price:100,time:Date.now()};assert.ok(e.validate({version:1,theme:'light',state:s}));assert.match(source,/s\.config=cfg\(\);delete s\.rebalanced/);});
test('all three student tabs link to real panels, with no removed pages',()=>{const html=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8');const tabs=[...html.matchAll(/<a href="#page-([^"]+)" role="tab"/g)].map(m=>m[1]);assert.deepEqual(tabs,['trade','market','class']);for(const name of tabs)assert.ok(html.includes('id="page-'+name+'"'));assert.doesNotMatch(html,/id="page-(bot|settings)"/);});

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
