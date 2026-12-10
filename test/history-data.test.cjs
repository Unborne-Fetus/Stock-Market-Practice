'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs/promises'),path=require('node:path'),os=require('node:os');
const {parseHistory,collectHistory}=require('../scripts/history-data.cjs');
const at=d=>Date.parse(d+'T14:30:00Z'), now=at('2026-12-10');
const make=(symbol,days,closes,currency='USD')=>({chart:{result:[{meta:{symbol,currency},timestamp:days.map(d=>at(d)/1000),indicators:{quote:[{close:closes}]}}]}});
test('keeps data for up to five calendar years, actual short histories, and correct currency',()=>{
  const archive=parseHistory(make('AAPL',['2020-12-10','2021-12-10','2024-06-21','2026-12-09','2026-12-10','2026-12-11'],[1,11,33,60,null,99]),'AAPL',now);
  assert.equal(archive.symbol,'AAPL');assert.equal(archive.source,'Yahoo Finance');
  assert.deepEqual(archive.history,[[at('2021-12-10'),11],[at('2024-06-21'),33],[at('2026-12-09'),60]]);
  assert.throws(()=>parseHistory(make('AAPL',['2026-12-09'],[12],'CAD'),'AAPL',now),/currency/);
  assert.equal(parseHistory(make('BRK-B',['2026-12-09'],[52]),'BRK.B',now).history.length,1);
});
test('publishes selected archives and retains last verified price history on provider failure',async t=>{
  const dir=await fs.mkdtemp(path.join(os.tmpdir(),'history-data-test-'));
  t.after(()=>fs.rm(dir,{recursive:true,force:true}));
  let updates=await collectHistory(dir,{now,symbols:['AAPL','NVDA'],request:async url=>{
    assert.match(url,/range=5y&interval=1d/);
    return url.includes('AAPL')?{ok:true,json:async()=>make('AAPL',['2021-12-10','2026-12-09'],[18,62])}:{ok:false,status:429};
  }});
  assert.equal(updates.available,1);const file=path.join(dir,'AAPL.json'), first=await fs.readFile(file,'utf8');
  updates=await collectHistory(dir,{now:now+7e7,symbols:['AAPL'],request:async()=>({ok:false,status:429})});
  assert.equal(updates.available,1);assert.equal(updates.updated,0);
  assert.equal(await fs.readFile(file,'utf8'),first);
  updates=await collectHistory(dir,{now:now+2e6,symbols:['AAPL'],request:async()=>assert.fail('The daily archive should be reused from cache')});
  assert.equal(updates.errors.length,0);
});
test('adds deduplicated filing-specific tickers without extending the practice catalog',()=>{
  const {supplementalSymbols}=require('../scripts/history-data.cjs');
  const sample={member:'Member',chamber:'U.S. House',district:'VA05',holder:'',ticker:'MU',tradeDate:'2026-12-01',filedDate:'2026-12-08',action:'Buy',amount:'$1,001 – $15,000',asset:'Micron Technology Common Stock',source:'https://disclosures-clerk.house.gov/public_disc/ptr-pdfs/2026/1234567.pdf'};
  const trades=[sample,sample,{...sample,ticker:'AAPL'},{...sample,ticker:'PLD',action:'Sell'},{...sample,ticker:'MMM',asset:'3M call option'},{...sample,ticker:'../TEST'}];
  assert.deepEqual(supplementalSymbols({version:1,windowStart:'2026-12-01',checkedAt:'2026-12-09',trades}),['MU']);
});
