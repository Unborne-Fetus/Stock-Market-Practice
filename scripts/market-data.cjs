'use strict';
// Build a public snapshot only from a provider account authorized to redistribute data.
const fs=require('node:fs/promises');
const SYMBOLS=["AAPL","MSFT","NVDA","GOOGL","META","AMD","AVGO","ORCL","CRM","IBM","INTC","KO","PEP","PG","WMT","COST","AMZN","MCD","SBUX","NKE","TSLA","F","HD","DIS","NFLX","JPM","BAC","V","MA","AXP","BRK.B","JNJ","PFE","MRK","ABBV","ABT","UNH","XOM","CVX","COP","NEE","DUK","CAT","DE","UNP","UPS","HON","GE","SPY","VTI","VXUS","QQQ","IWM","DIA","BND","SGOV","TLT","GLD"];
const token=process.env.FINNHUB_TOKEN;
const DAY=86400000;
let nextRequest=0;
async function request(path){await new Promise(resolve=>setTimeout(resolve,Math.max(0,nextRequest-Date.now())));nextRequest=Date.now()+1300;const response=await fetch('https://finnhub.io/api/v1/'+path,{headers:{'X-Finnhub-Token':token},signal:AbortSignal.timeout(12000)});if(!response.ok)throw Error('Provider returned HTTP '+response.status);return response.json()}
async function main(){
 if(!token||process.env.MARKET_DATA_REDISTRIBUTION_APPROVED!=='true')throw Error('An approved redistribution license and provider credential are required.');
 const now=Date.now(),end=Math.floor(now/1000),date=n=>new Date(now-n*DAY).toISOString().slice(0,10);
 let previous={};try{previous=JSON.parse(await fs.readFile(process.argv[3],'utf8'))}catch{};const data={version:1,generatedAt:now,source:'Finnhub',quotes:{...(previous.quotes||{})},history:{...(previous.history||{})},news:{...(previous.news||{})},cursor:0};let offset=Number.isInteger(previous.cursor)?previous.cursor%SYMBOLS.length:0;const research=new Set(Array.from({length:8},(_,i)=>SYMBOLS[(offset+i)%SYMBOLS.length]));data.cursor=(offset+8)%SYMBOLS.length;let updated=0;
 for(const symbol of SYMBOLS){
  try{const r=await request('quote?symbol='+symbol);if(Number.isFinite(r.c)&&r.c>0&&Number.isFinite(r.t)&&r.t>0&&r.t*1000<=now+60000){data.quotes[symbol]={price:r.c,time:r.t*1000,change:Number.isFinite(r.dp)?r.dp:null};updated++}}catch(e){console.warn(symbol+' quote unavailable: '+e.message)}
  if(!research.has(symbol))continue;
  try{const r=await request('stock/candle?symbol='+symbol+'&resolution=D&from='+(end-180*86400)+'&to='+end);if(r.s==='ok'&&Array.isArray(r.t)&&Array.isArray(r.c))data.history[symbol]=r.t.map((t,i)=>[t*1000,r.c[i]]).filter(x=>Number.isFinite(x[0])&&Number.isFinite(x[1])&&x[1]>0).slice(-190)}catch(e){console.warn(symbol+' history unavailable: '+e.message)}
  try{const r=await request('company-news?symbol='+symbol+'&from='+date(7)+'&to='+date(0));if(Array.isArray(r))data.news[symbol]=r.filter(x=>typeof x.url==='string'&&x.url.startsWith('https://')&&typeof x.headline==='string'&&Number.isFinite(x.datetime)).sort((a,b)=>b.datetime-a.datetime).slice(0,8).map(({url,headline,source,datetime})=>({url,headline,source,datetime}))}catch(e){console.warn(symbol+' news unavailable: '+e.message)}
 }
 if(!updated)throw Error('No valid stock prices returned; previous snapshot retained.');
 await fs.writeFile(process.argv[2]||'market.json',JSON.stringify(data));console.log('Valid prices: '+Object.keys(data.quotes).length+'/'+SYMBOLS.length);
}
main().catch(e=>{console.error(e.message);process.exitCode=1});
