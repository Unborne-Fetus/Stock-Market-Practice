const {test}=require('node:test'),assert=require('node:assert/strict');
const {SYMBOLS,parseChart,collect}=require('../scripts/market-data.cjs');
const NOW=Date.UTC(2026,11,9,22),DAY=86400000;
function chart(symbol='AAPL'){
  return {chart:{result:[{meta:{symbol,currency:'USD',regularMarketPrice:110,regularMarketTime:(NOW-3600000)/1000,chartPreviousClose:50},
    timestamp:[(NOW-2*DAY)/1000,(NOW-DAY)/1000,(NOW-6*3600000)/1000],indicators:{quote:[{close:[90,100,110]}]}}],error:null}};
}
test('real chart data keeps price and provider time, and calculates change from the previous day',()=>{
  const {quote,history}=parseChart(chart(),'AAPL',NOW);
  assert.equal(quote.price,110);assert.equal(quote.time,NOW-3600000);
  assert.ok(Math.abs(quote.change-10)<1e-8);assert.equal(quote.source,'Yahoo Finance');
  assert.equal(history.length,3);
  assert.equal(parseChart(chart('BRK-B'),'BRK.B',NOW).quote.price,110);
});
test('malformed prices, future observations and wrong symbols or currencies are rejected',()=>{
  for(const patch of [{regularMarketPrice:0},{regularMarketPrice:null},{regularMarketTime:(NOW+120000)/1000},{symbol:'WRONG'},{currency:'EUR'}]){
    const data=chart();Object.assign(data.chart.result[0].meta,patch);
    assert.throws(()=>parseChart(data,'AAPL',NOW));
  }
  const data=chart();data.chart.result[0].indicators.quote[0].close=[null,-1,NaN];
  assert.throws(()=>parseChart(data,'AAPL',NOW),/observations/);
});
test('collection covers the catalog and retains original timestamps on partial provider failure',async()=>{
  const previous={source:'Yahoo Finance',quotes:{KO:{price:60,time:NOW-DAY,reference:true}},history:{KO:[[NOW-DAY,60]]}};
  const request=async url=>{
    const symbol=decodeURIComponent(new URL(url).pathname.split('/').at(-1));
    if(symbol==='KO')return {ok:false,status:429};
    return {ok:true,json:async()=>chart(symbol)};
  };
  const {data,updated,errors}=await collect(previous,request,NOW);
  assert.equal(SYMBOLS.length,86);assert.equal(updated,85);assert.equal(errors.length,1);
  assert.equal(Object.keys(data.quotes).length,86);assert.equal(Object.keys(data.history).length,86);
  assert.equal(data.quotes.KO.price,60);assert.equal(data.quotes.KO.time,NOW-DAY);
  assert.equal(data.quotes['BRK.B'].price,110);assert.equal(data.quotes.BTC,undefined);
});
test('a total provider outage never replaces the previous feed with an empty or fabricated snapshot',async()=>{
  const previous={source:'Yahoo Finance',quotes:{AAPL:{price:100,time:NOW-DAY,reference:true}}};
  await assert.rejects(collect(previous,async()=>({ok:false,status:503}),NOW),/previous snapshot retained/);
  assert.equal(previous.quotes.AAPL.time,NOW-DAY);
});
