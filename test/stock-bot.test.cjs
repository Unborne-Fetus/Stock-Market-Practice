const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const source=fs.readFileSync(require('node:path').join(__dirname,'..','app.js'),'utf8').replace(/\nboot\(\);\s*$/,'');
const now=Date.now(),day=86400000;
function setup(){
 const ctx=vm.createContext({console,Date,Intl});
 vm.runInContext(source+'\n quotes => { q=quotes };globalThis.api={startStockBot,tickStockBot,stopStockBot,botValue,parseBot,botNewsFor,compileBotEvidence,smartTargets,BOT_MODE_TARGETS,set:(state,quotes)=>{s=state;q=quotes}};',ctx);
 const state={start:now-2*day,initial:1000,cash:400,holdings:{AMD:1.25,BTC:.005},last:{},trades:[{symbol:'AMD',side:'buy'}],history:[]};
 const quote=(price,time)=>({price,time,source:'Yahoo Finance',reference:true});
 const all={AMD:quote(200,now-60000),BTC:{price:70000,time:now-60000},VTI:quote(250,now-60000),VXUS:quote(100,now-60000),BND:quote(75,now-60000)};
 const fresh=()=>{for(const key of Object.keys(all))all[key].time=now+300000};
 const calm=async keys=>({time:now,assets:keys.map(key=>({key,change:1,trend:3,caution:false})),headlines:[]});
 ctx.api.set(state,all);
 return {state,all,fresh,calm,api:ctx.api};
}
test('stock bot starts only on explicit action, with the same cash and independent copies of every holding',async()=>{
 const {api,state,all,calm}=setup();
 assert.equal(await api.tickStockBot(now,calm),false);
 assert.equal(api.startStockBot('three','daily',now),true);
 const bot=state.bot;
 assert.deepEqual(JSON.parse(JSON.stringify(bot.holdings)),state.holdings);
 assert.notEqual(bot.holdings,state.holdings);
 assert.notEqual(bot.last.AMD,all.AMD);
 assert.equal(bot.cash,400);assert.equal(api.botValue(bot),1000);assert.equal(bot.startValue,1000);
 assert.equal(bot.trades.length,0);
 assert.equal(api.startStockBot('equal','daily',now),false);
 assert.equal(await api.tickStockBot(now+300000,calm),false);
 assert.equal(bot.status,'delayed');assert.equal(bot.trades.length,0);
});
test('a bot rebalance applies only to the bot, uses real quote timestamps, and respects each cadence',async()=>{
 const {api,state,fresh,calm}=setup(),original=JSON.stringify({...state});
 assert.equal(api.startStockBot('three','daily',now),true);
 fresh();
 assert.equal(await api.tickStockBot(now+300000,calm),true);
 const {bot,...person}=state;
 assert.equal(JSON.stringify(person),original);
 assert.ok(bot.holdings.VTI>0&&bot.holdings.VXUS>0&&bot.holdings.BND>0);
 assert.equal(bot.holdings.AMD,0);assert.equal(bot.holdings.BTC,0);assert.ok(bot.cash>=0);
 assert.ok(bot.trades.every(t=>t.fee>0&&t.quoteTime===now+300000));
 const count=bot.trades.length;
 assert.equal(await api.tickStockBot(now+3600000,calm),false);assert.equal(bot.trades.length,count);
 assert.equal(api.stopStockBot(),true);
 assert.ok(bot.closed.botWorth>0);
 assert.equal(await api.tickStockBot(now+2*day,calm),false);
 assert.ok(api.parseBot(JSON.parse(JSON.stringify(bot)),state));
 assert.equal(api.parseBot({...bot,cash:-2},state),null);
});
test('risk guard and missing data hold the bot in cash or its copied holdings; stop during a check prevents fills',async()=>{
 const {api,state,fresh,calm}=setup();
 api.startStockBot('three','once',now);fresh();
 let result=await api.tickStockBot(now+300000,async keys=>({assets:keys.map(key=>({key,change:9,trend:20,caution:true})),headlines:[]}));
 assert.equal(result,false);assert.equal(state.bot.status,'review');assert.equal(state.bot.trades.length,0);
 result=await api.tickStockBot(now+300001,async keys=>({assets:keys.map(key=>({key,change:null,trend:null,caution:false})),headlines:[]}));
 assert.equal(result,false);assert.equal(state.bot.status,'history');
 assert.equal(state.bot.cash,400);
 let finish;
 const delayed=api.tickStockBot(now+300002,keys=>new Promise(resolve=>{finish=async()=>resolve(await calm(keys))}));
 api.stopStockBot();await finish();
 assert.equal(await delayed,false);assert.equal(state.bot.trades.length,0);
});
test('ticker-specific recent news strengthens the guard, but broad news alone is not a trading signal',()=>{
 const {api}=setup(),stamp=now-1000;
 const hay=[
   {headline:'AMD reports earnings',publishedAt:stamp,source:'Example'},
   {headline:'Fed weighs interest rates',publishedAt:stamp,source:'Example'},
   {headline:'Old AMD story',publishedAt:now-3*day},
   {headline:'General tech news',publishedAt:stamp}
 ];
 const news=api.botNewsFor(hay,['AMD','BTC'],now);
 assert.equal(news.length,2);assert.deepEqual(Array.from(news[0].symbols),['AMD']);assert.equal(news[1].macro,true);
 const sample=Array.from({length:6},(_,i)=>({time:now-(8-i)*day,value:i===5?190:184}));
 const facts=api.compileBotEvidence(['AMD'],[{status:'fulfilled',value:sample}],news,now);
 assert.equal(facts.assets[0].caution,true);
 const without=api.compileBotEvidence(['AMD'],[{status:'fulfilled',value:sample}],[news[1]],now);
 assert.equal(without.assets[0].caution,false);
});


test('fixed modes differ and SMART preserves cash and risk mix while making only one bounded tilt',async()=>{
 const {api,state,all,fresh}=setup();
 assert.equal(api.BOT_MODE_TARGETS.aggressive.BTC,.15);
 assert.equal(api.BOT_MODE_TARGETS.moderate.BND,.20);
 assert.equal(api.BOT_MODE_TARGETS.defensive.BND+api.BOT_MODE_TARGETS.defensive.SGOV,.70);
 all.META={price:100,time:now-60000,source:'Yahoo Finance',reference:true};
 api.startStockBot('smart','daily',now);
 assert.equal(state.bot.style.cash,.40);
 assert.equal(state.bot.style.weights.AMD,.25);
 assert.equal(state.bot.style.weights.BTC,.35);
 assert.match(state.bot.style.label,/40% cash/);
 fresh();
 const goodEvidence=async keys=>({time:now,assets:keys.map(key=>({key,change:1,trend:key==='META'?10:1,volatility:1,caution:false})),headlines:[]});
 assert.equal(await api.tickStockBot(now+300000,goodEvidence),true);
 assert.match(state.bot.review.decision,/AMD to META/);
 assert.ok(state.bot.cash>=400);
 assert.equal(state.bot.holdings.BTC,.005);
 assert.ok(state.bot.holdings.META>0&&state.bot.holdings.META*100<=50);
 assert.equal(state.holdings.AMD,1.25);assert.equal(state.cash,400);
 assert.ok(api.parseBot(JSON.parse(JSON.stringify(state.bot)),state));
});
test('SMART does not chase a higher-risk asset or trade when no peer is clearly stronger',async()=>{
 const {api,state,fresh}=setup();
 api.startStockBot('smart','daily',now);fresh();
 const plan=api.smartTargets(state.bot.style,[
  {key:'AMD',trend:3,volatility:1},{key:'META',trend:30,volatility:12},
  {key:'BTC',trend:30,volatility:.1},{key:'BND',trend:10,volatility:.1}]);
 assert.equal(plan.tilt,null);
 const same=async keys=>({assets:keys.map(key=>({key,change:1,trend:2,volatility:1,caution:false})),headlines:[]});
 assert.equal(await api.tickStockBot(now+300000,same),true);
 assert.equal(state.bot.status,'aligned');assert.equal(state.bot.trades.length,0);
});
