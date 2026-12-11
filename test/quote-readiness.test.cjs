const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');

const source=fs.readFileSync(path.join(__dirname,'..','app.js'),'utf8').replace(/\nboot\(\);\s*$/,'');
const now=Date.UTC(2026,11,11,15,24);
const day=86400000;
class Clock extends Date{static now(){return now}}
function layout(quotes){
  const fields=new Map([['symbol',{value:'AAPL'}],['dollars',{value:'20'}]]);
  const getElementById=id=>{if(!fields.has(id))fields.set(id,{});return fields.get(id)};
  const context=vm.createContext({console,Date:Clock,Intl,document:{getElementById},quotes,now});
  vm.runInContext(source+`
    q=quotes;
    s={start:now,cash:1000,holdings:{}};
    updateLayout();
    globalThis.catalogLength=K.length;
  `,context);
  return {fields,total:context.catalogLength};
}
test('readiness counts recent delayed stocks, bonds and fresh crypto as practice-ready',()=>{
  const reference={source:'Yahoo Finance',reference:true,time:now-day,price:100};
  const {fields,total}=layout({
    AAPL:reference,
    BND:{...reference,price:70},
    BTC:{price:50,time:now-10000},
    MSFT:{...reference,time:now-7*day},
    ETH:{price:80,time:now+120000},
    SOL:{price:25,time:now-3600000},
  });
  assert.equal(fields.get('connection-summary').textContent,`3/${total} prices ready for practice.`);
  assert.equal(fields.get('trade').disabled,false,'the count agrees with an allowed simulated buy');
  assert.equal(fields.get('sell-trade').disabled,true,'no sell button for a position not held');
});
test('readiness remains zero when only outdated or invalid quotes exist',()=>{
  const {fields,total}=layout({
    AAPL:{source:'Yahoo Finance',reference:true,price:100,time:now-9*day},
    BND:{source:'Yahoo Finance',reference:true,price:0,time:now},
    BTC:{price:50,time:now-3600000},
  });
  assert.equal(fields.get('connection-summary').textContent,`0/${total} prices ready for practice.`);
  assert.equal(fields.get('trade').disabled,true);
});
