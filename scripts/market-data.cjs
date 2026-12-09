'use strict';
const fs=require('node:fs/promises'),path=require('node:path');
const {readFileSync}=require('node:fs');
const catalog=JSON.parse(readFileSync(path.join(__dirname,'..','app.js'),'utf8').match(/^const A=(\{[^\n]+\});$/m)[1]);
const SYMBOLS=Object.keys(catalog).filter(k=>catalog[k][1]!=='crypto');
const SOURCE='Yahoo Finance',DAY=86400000;
const validNumber=n=>typeof n==='number'&&Number.isFinite(n);
const providerSymbol=k=>k.replace('.','-');
function parseChart(data,symbol,now=Date.now()){
  const chart=data?.chart?.result?.[0],meta=chart?.meta;
  if(data?.chart?.error||!meta||meta.symbol!==providerSymbol(symbol)||meta.currency!=='USD')throw Error('Invalid symbol or currency');
  const price=meta.regularMarketPrice,stamp=meta.regularMarketTime*1000;
  if(!validNumber(price)||price<=0||!validNumber(stamp)||stamp<=0||stamp>now+60000)throw Error('Invalid price or timestamp');
  const closes=chart.indicators?.quote?.[0]?.close;
  if(!Array.isArray(chart.timestamp)||!Array.isArray(closes))throw Error('Missing daily history');
  const daily=new Map();
  chart.timestamp.forEach((t,i)=>{
    const time=t*1000,value=closes[i];
    if(validNumber(time)&&time>0&&time<=now+60000&&validNumber(value)&&value>0)daily.set(time,value);
  });
  const history=[...daily].sort((a,b)=>a[0]-b[0]).slice(-200);
  if(!history.length)throw Error('No valid daily observations');
  // chartPreviousClose is the close before the entire requested range, not yesterday.
  const previous=history.filter(([t])=>Math.floor(t/DAY)<Math.floor(stamp/DAY)).at(-1)?.[1];
  return {quote:{price,time:stamp,change:previous?(price/previous-1)*100:null,source:SOURCE,reference:true},history};
}
async function collect(previous={},request=fetch,now=Date.now()){
  const data={version:1,generatedAt:now,source:SOURCE,attribution:'Market data from Yahoo Finance; prices may be delayed.',quotes:{},history:{},news:{}};
  // Keep the last genuine observation on partial failures, with its original time.
  if(previous.source===SOURCE)for(const k of SYMBOLS){
    const x=previous.quotes?.[k];
    if(validNumber(x?.price)&&x.price>0&&validNumber(x.time)&&x.time>0&&x.time<=now+60000){
      data.quotes[k]={...x,source:SOURCE,reference:true};
      if(Array.isArray(previous.history?.[k]))data.history[k]=previous.history[k];
    }
  }
  let index=0,updated=0;
  const errors=[];
  async function worker(){
    while(index<SYMBOLS.length){
      const symbol=SYMBOLS[index++];
      try{
        const response=await request('https://query1.finance.yahoo.com/v8/finance/chart/'+encodeURIComponent(providerSymbol(symbol))+'?range=6mo&interval=1d',{
          headers:{'User-Agent':'StockMarketPractice/1.0 (educational paper trading)','Accept':'application/json'},signal:AbortSignal.timeout(20000)
        });
        if(!response.ok)throw Error('Provider HTTP '+response.status);
        const result=parseChart(await response.json(),symbol,now);
        if(!data.quotes[symbol]||result.quote.time>=data.quotes[symbol].time){
          data.quotes[symbol]=result.quote;data.history[symbol]=result.history;updated++;
        }
      }catch(e){errors.push(symbol+': '+e.message)}
    }
  }
  await Promise.all(Array.from({length:3},worker));
  if(!updated)throw Error('No stock prices updated; previous snapshot retained. '+errors.slice(0,3).join('; '));
  return {data,updated,errors};
}
async function main(){
  const out=process.argv[2]||'market.json';let previous={};
  if(process.argv[3])try{previous=JSON.parse(await fs.readFile(process.argv[3],'utf8'))}catch{}
  const {data,updated,errors}=await collect(previous);
  for(const error of errors)console.warn(error);
  await fs.writeFile(out,JSON.stringify(data));
  console.log('Updated '+updated+'/'+SYMBOLS.length+' stock and fund prices with original provider timestamps.');
}
module.exports={SYMBOLS,parseChart,collect};
if(require.main===module)main().catch(e=>{console.error(e.message);process.exitCode=1});
