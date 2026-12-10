'use strict';
const fs=require('node:fs/promises'),path=require('node:path');
const {SYMBOLS}=require('./market-data.cjs');
const {readTrades}=require('../congress.js');
const DAY=86400000, FRESH=18*60*60*1000;
const providerSymbol=k=>k.replace('.','-');

function parseHistory(data,symbol,now=Date.now()){
  const chart=data?.chart?.result?.[0];
  if(data?.chart?.error||chart?.meta?.symbol!==providerSymbol(symbol)||chart.meta.currency!=='USD')throw Error('Invalid symbol or currency');
  const closes=chart.indicators?.quote?.[0]?.close;
  if(!Array.isArray(chart.timestamp)||!Array.isArray(closes))throw Error('Missing daily prices');
  const start=new Date(now);
  start.setUTCFullYear(start.getUTCFullYear()-5);
  const minimum=start.getTime()-DAY;
  const seen=new Map();
  for(const [i,seconds] of chart.timestamp.entries()){
    const time=seconds*1000,price=closes[i];
    if(Number.isFinite(time)&&time>=minimum&&time<=now+60000&&Number.isFinite(price)&&price>0)
      seen.set(time,price);
  }
  const history=[...seen].sort((a,b)=>a[0]-b[0]);
  if(!history.length)throw Error('No valid daily observations');
  return {version:1,symbol,source:'Yahoo Finance',checkedAt:now,history};
}

function supplementalSymbols(snapshot){
  const catalog=new Set(SYMBOLS);
  return [...new Set(readTrades(snapshot).filter(t=>t.action==='Buy'&&
    /^[A-Z]{1,5}(?:[.-][A-Z]{1,2})?$/.test(t.ticker)&&!catalog.has(t.ticker)&&
    !/\b(?:options?|warrants?|convertible notes?|put contracts?|call contracts?)\b/i.test(t.asset)
  ).map(t=>t.ticker))].slice(0,100);
}
async function collectHistory(directory,{request=fetch,now=Date.now(),symbols=SYMBOLS,range='5y'}={}){
  await fs.mkdir(directory,{recursive:true});
  let index=0,updated=0,available=0;
  const errors=[];
  async function worker(){
    while(index<symbols.length){
      const symbol=symbols[index++], file=path.join(directory,symbol+'.json');
      let saved;
      try{saved=JSON.parse(await fs.readFile(file,'utf8'))}catch{}
      const cached=saved?.version===1&&saved.symbol===symbol&&saved.source==='Yahoo Finance'&&Array.isArray(saved.history)&&saved.history.length>0;
      if(cached&&now-saved.checkedAt>=0&&now-saved.checkedAt<FRESH){available++;continue;}
      try{
        const r=await request('https://query1.finance.yahoo.com/v8/finance/chart/'+encodeURIComponent(providerSymbol(symbol))+'?range='+range+'&interval=1d',{
          headers:{'User-Agent':'StockMarketPractice/1.0 (educational paper trading)','Accept':'application/json'},
          signal:AbortSignal.timeout(11000)
        });
        if(!r.ok)throw Error('Provider HTTP '+r.status);
        const fresh=parseHistory(await r.json(),symbol,now);
        if(cached&&fresh.history.at(-1)[0]<saved.history.at(-1)[0])throw Error('Provider returned older data');
        // Preserve verified preceding sessions if the provider only returns a partial range.
        if(cached){
          const days=new Map([...saved.history,...fresh.history]);
          const since=new Date(now);
          since.setUTCFullYear(since.getUTCFullYear()-5);
          fresh.history=[...days].filter(([ms,close])=>Number.isFinite(ms)&&ms>=since.getTime()-DAY&&ms<=now+60000&&Number.isFinite(close)&&close>0).sort((a,b)=>a[0]-b[0]);
        }
        await fs.writeFile(file+'.tmp',JSON.stringify(fresh)+'\n');
        await fs.rename(file+'.tmp',file);
        updated++;available++;
      }catch(e){if(cached)available++;errors.push(symbol+': '+e.message);}
    }
  }
  await Promise.all(Array.from({length:5},worker));
  return {updated,available,total:symbols.length,errors};
}

module.exports={parseHistory,collectHistory,supplementalSymbols};
async function main(){
  const directory=process.argv[2]||'history';
  const filingSource=process.argv[3];
  const options=filingSource?{symbols:supplementalSymbols(JSON.parse(await fs.readFile(filingSource,'utf8'))),range:'1y'}:undefined;
  const r=await collectHistory(directory,options);
  for(const error of r.errors)console.warn(error);
  console.log((filingSource?'Supplemental House purchase history':'Long history')+': '+r.available+'/'+r.total+' available, '+r.updated+' refreshed');
  if(process.env.GITHUB_OUTPUT&&r.updated) await fs.appendFile(process.env.GITHUB_OUTPUT,'changed=true\n');
}
if(require.main===module)main().catch(e=>{console.error(e.message);process.exitCode=1});
