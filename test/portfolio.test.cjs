const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const source=fs.readFileSync(path.join(__dirname,'..','app.js'),'utf8').replace(/\nboot\(\);\s*$/,'');
function engine(){const ctx=vm.createContext({Date,Intl,console,document:{getElementById:()=>({})}});vm.runInContext(source+'\n globalThis.engine={K,matchingAssets,stockQuote,backupQuote,eligible,quoteLabel,cfg,validate,order,value,active,load,set:(state,quotes)=>{s=state;q=quotes},get:()=>s};',ctx);return ctx.engine}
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

test('expanded catalog is searchable and covers eight categories',()=>{let e=engine();assert.equal(e.K.length,60);assert.ok(e.matchingAssets('coca-cola').includes('KO'));assert.ok(e.matchingAssets('','Healthcare').includes('JNJ'));assert.equal(e.matchingAssets('','Crypto').length,2);assert.equal(e.matchingAssets('zz-not-an-asset').length,0)});
test('empty market feed never produces fabricated quotes',()=>{let e=engine();assert.throws(()=>e.stockQuote({quotes:{}},'KO'),/Price unavailable/);let x=e.stockQuote({quotes:{KO:{price:10,time:Date.now(),change:1}}},'KO');assert.equal(x.price,10)});

test('daily IEX references retain source timestamps and are eligible only while recent',()=>{let e=engine(),now=Date.now(),s=state();let x=e.stockQuote({source:'IEX HIST',quotes:{KO:{price:50,time:now-86400000,reference:true}}},'KO');assert.equal(x.source,'IEX HIST');assert.equal(e.quoteLabel('KO',x,now),'IEX daily reference');e.set(s,{KO:x});assert.equal(e.eligible('KO'),true);e.set(s,{KO:{...x,time:now-6*86400000}});assert.equal(e.eligible('KO'),false);});

test('fallback covers stocks and funds without affecting the order feed',()=>{
  const e=engine(),session=state();
  for(const k of ['AAPL','BRK.B','SPY','BND']){
    const fallback=e.backupQuote(k);
    assert.ok(fallback.url.startsWith('https://www.quotelinks.com/'));
    assert.equal(fallback.kind,['SPY','BND'].includes(k)?'etf':'stock');
  }
  assert.equal(e.backupQuote('BTC'),null);
  assert.equal(e.backupQuote('__proto__'),null);
  e.set(session,{});
  assert.throws(()=>e.order('AAPL','buy',100,'test'),/fresh quote/);
  assert.equal(session.cash,1000);
  const recent={price:50,time:Date.now()-86400000,reference:true,source:'IEX HIST'};
  e.set(session,{AAPL:recent});
  assert.equal(e.backupQuote('AAPL'),null);
  e.set(session,{AAPL:{...recent,time:Date.now()-6*86400000}});
  assert.equal(e.backupQuote('AAPL').kind,'stock');
});
test('the third-party embed is isolated and packaged in the student entry points',()=>{
  const file=p=>fs.readFileSync(path.join(__dirname,'..',p),'utf8');
  const frame=file('index.html').match(/<iframe[^>]*id="backup-quote-frame"[^>]*>/)?.[0];
  assert.match(frame,/sandbox="allow-scripts allow-popups allow-popups-to-escape-sandbox"/);
  assert.doesNotMatch(frame,/allow-same-origin|allow-top-navigation/);
  assert.doesNotMatch(file('app.js'),/postMessage|contentWindow|stockcard\.js/);
  assert.match(file('quote-card.js'),/https:\/\/www\.quotelinks\.com\/widgets\/stockcard\.js/);
  assert.match(file('.github/workflows/build.yml'),/cp quote-card.html quote-card.js public/);
  for(const name of ['quote-card.html','quote-card.js'])assert.ok(JSON.parse(file('package.json')).build.files.includes(name));
});

test('Explore places the provider price inside its full chart with no separate card heading',()=>{
  const html=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8');
  const widget=fs.readFileSync(path.join(__dirname,'..','quote-card.js'),'utf8');
  assert.doesNotMatch(html,/<strong>Last close<\/strong>/);
  assert.match(html,/class="chart-section"><h2>Price over time/);
  assert.match(html,/chart-section:has\(#backup-quote:not\(\[hidden\]\)\) \.native-chart/);
  assert.match(widget,/card\.dataset\.size='full'/);
  assert.match(widget,/card\.dataset\.range='1m'/);
});
