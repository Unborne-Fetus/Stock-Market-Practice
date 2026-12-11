const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');

const source=fs.readFileSync(path.join(__dirname,'..','app.js'),'utf8').replace(/\nboot\(\);\s*$/,'');
const turn=()=>new Promise(resolve=>setImmediate(resolve));
function setup({stocksUnavailable=false}={}){
  let releaseCrypto;
  const pendingCrypto=new Promise(resolve=>{releaseCrypto=resolve});
  const button={disabled:false},renders=[],statuses=[],requests=[];
  const context=vm.createContext({console,Date,Intl,document:{getElementById:id=>id==='refresh'?button:{set textContent(value){statuses.push(value)}}},button,renders,statuses,requests,pendingCrypto,stocksUnavailable});
  vm.runInContext(source+`
    render=()=>renders.push({...q});
    quote=async symbol=>{
      requests.push(symbol);
      if(cryptoAsset(symbol))return pendingCrypto;
      if(stocksUnavailable)throw Error("feed unavailable");
      return {price:symbol==="AAPL"?125:100,time:Date.now()};
    };
    Object.assign(globalThis,{refresh,keys:K});
  `,context);
  return {...context,releaseCrypto};
}
test('stock quotes render while crypto is still pending',async()=>{
  const {refresh,button,renders,requests,releaseCrypto,keys,statuses}=setup();
  const first=refresh();
  try{
    await turn();
    assert.equal(button.disabled,true);
    assert.equal(renders.at(-1)?.AAPL?.price,125);
    assert.equal(renders.at(-1)?.BTC,undefined);
    const requestCount=requests.length;
    await refresh();
    assert.equal(requests.length,requestCount,'refresh cannot overlap the pending update');
  }finally{
    releaseCrypto({price:20,time:Date.now()});
    await first;
  }
  assert.equal(button.disabled,false);
  assert.equal(renders.at(-1).BTC.price,20);
  assert.equal(Object.keys(renders.at(-1)).length,keys.length);
  assert.equal(statuses.at(-1),'Prices updated.');
});
test('a stock feed failure does not fabricate quotes or block crypto',async()=>{
  const {refresh,button,renders,releaseCrypto,statuses}=setup({stocksUnavailable:true});
  const first=refresh();
  await turn();
  assert.equal(button.disabled,true);
  releaseCrypto({price:20,time:Date.now()});
  await first;
  assert.equal(button.disabled,false);
  assert.equal(renders.at(-1).AAPL,undefined);
  assert.equal(renders.at(-1).BTC.price,20);
  assert.match(statuses.at(-1),/Some prices are unavailable/);
});
