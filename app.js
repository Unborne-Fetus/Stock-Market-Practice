'use strict';
const $=x=>document.getElementById(x), DAY=86400000, COST=.0015, STORE='smp-v1';
const A={"AAPL":["Apple","volatile"],"MSFT":["Microsoft","volatile"],"NVDA":["NVIDIA","volatile"],"GOOGL":["Alphabet","stock"],"META":["Meta","stock"],"AMD":["AMD","stock"],"AVGO":["Broadcom","stock"],"ORCL":["Oracle","stock"],"CRM":["Salesforce","stock"],"IBM":["IBM","stock"],"INTC":["Intel","stock"],"KO":["Coca-Cola","steady"],"PEP":["PepsiCo","stock"],"PG":["Procter & Gamble","stock"],"WMT":["Walmart","stock"],"COST":["Costco","stock"],"AMZN":["Amazon","stock"],"MCD":["McDonald's","stock"],"SBUX":["Starbucks","stock"],"NKE":["Nike","stock"],"TSLA":["Tesla","volatile"],"F":["Ford","stock"],"HD":["Home Depot","stock"],"DIS":["Disney","stock"],"NFLX":["Netflix","stock"],"JPM":["JPMorgan Chase","stock"],"BAC":["Bank of America","stock"],"V":["Visa","stock"],"MA":["Mastercard","stock"],"AXP":["American Express","stock"],"BRK.B":["Berkshire Hathaway","stock"],"JNJ":["Johnson & Johnson","stock"],"PFE":["Pfizer","stock"],"MRK":["Merck","stock"],"ABBV":["AbbVie","stock"],"ABT":["Abbott","stock"],"UNH":["UnitedHealth Group","stock"],"XOM":["Exxon Mobil","stock"],"CVX":["Chevron","stock"],"COP":["ConocoPhillips","stock"],"NEE":["NextEra Energy","stock"],"DUK":["Duke Energy","stock"],"CAT":["Caterpillar","stock"],"DE":["Deere","stock"],"UNP":["Union Pacific","stock"],"UPS":["UPS","stock"],"HON":["Honeywell","stock"],"GE":["GE Aerospace","stock"],"SPY":["S&P 500 ETF","steady"],"VTI":["US total market","steady"],"VXUS":["International stocks","steady"],"QQQ":["Nasdaq-100 ETF","fund"],"IWM":["Russell 2000 ETF","fund"],"DIA":["Dow Jones ETF","fund"],"BND":["Aggregate bond ETF","bond"],"SGOV":["Treasury bill ETF","bond"],"TLT":["Long-term Treasury ETF","bond"],"GLD":["Gold ETF","fund"],"BTC":["Bitcoin","crypto"],"ETH":["Ethereum","crypto"],"ADBE":["Adobe","stock"],"PLTR":["Palantir","stock"],"QCOM":["Qualcomm","stock"],"CSCO":["Cisco","stock"],"TGT":["Target","stock"],"LOW":["Lowe’s","stock"],"UBER":["Uber","stock"],"GM":["General Motors","stock"],"WFC":["Wells Fargo","stock"],"C":["Citigroup","stock"],"GS":["Goldman Sachs","stock"],"SCHW":["Charles Schwab","stock"],"LLY":["Eli Lilly","stock"],"TMO":["Thermo Fisher Scientific","stock"],"ISRG":["Intuitive Surgical","stock"],"SLB":["SLB","stock"],"SO":["Southern Company","stock"],"RTX":["RTX","stock"],"LMT":["Lockheed Martin","stock"],"WM":["Waste Management","stock"],"SOL":["Solana","crypto"],"XRP":["XRP","crypto"],"ADA":["Cardano","crypto"],"DOGE":["Dogecoin","crypto"],"AVAX":["Avalanche","crypto"],"LINK":["Chainlink","crypto"],"LTC":["Litecoin","crypto"],"BCH":["Bitcoin Cash","crypto"],"SHY":["1–3 Year U.S. Treasury ETF","bond"],"IEF":["7–10 Year U.S. Treasury ETF","bond"],"TIP":["U.S. Inflation-Protected Bond ETF","bond"],"LQD":["Investment Grade Corporate Bond ETF","bond"],"HYG":["High Yield Corporate Bond ETF","bond"],"MUB":["National Municipal Bond ETF","bond"],"BNDX":["Total International Bond ETF","bond"],"VTIP":["Short-Term Inflation-Protected Bond ETF","bond"]};
const DESCRIPTIONS={"AAPL":"Consumer electronics and services.","MSFT":"Software and cloud computing.","NVDA":"AI and graphics chips; price can swing widely.","GOOGL":"Search, advertising and cloud services.","META":"Social media and digital advertising.","AMD":"Computer processors and graphics chips.","AVGO":"Semiconductors and infrastructure software.","ORCL":"Enterprise databases and cloud services.","CRM":"Business software and customer management.","IBM":"Enterprise technology and consulting.","INTC":"Computer chips and manufacturing.","KO":"Established beverage business; often considered defensive.","PEP":"Drinks and snack foods.","PG":"Everyday household products.","WMT":"Groceries and general retail.","COST":"Membership-based retail stores.","AMZN":"Online retail and cloud computing.","MCD":"Global restaurant business.","SBUX":"Coffee shops and beverages.","NKE":"Athletic footwear and clothing.","TSLA":"Electric vehicles and energy; shares can be volatile.","F":"Cars, trucks and vehicle manufacturing.","HD":"Home improvement retail.","DIS":"Entertainment, media and theme parks.","NFLX":"Streaming entertainment.","JPM":"Banking and financial services.","BAC":"Consumer and commercial banking.","V":"Electronic payment networks.","MA":"Global payment networks.","AXP":"Payment cards and financial services.","BRK.B":"Diversified businesses and insurance.","JNJ":"Healthcare products and medicines.","PFE":"Pharmaceutical research and medicines.","MRK":"Medicines and vaccines.","ABBV":"Specialty pharmaceutical products.","ABT":"Medical devices and diagnostic products.","UNH":"Health insurance and health services.","XOM":"Oil and gas; sensitive to commodity prices.","CVX":"Energy production and refining.","COP":"Oil and natural gas production.","NEE":"Electric utilities and renewable power.","DUK":"Electric and gas utility services.","CAT":"Construction and mining machinery.","DE":"Agricultural and construction equipment.","UNP":"Rail freight transportation.","UPS":"Parcel delivery and logistics.","HON":"Industrial technology and automation.","GE":"Aircraft engines and aviation services.","SPY":"Fund tracking large US companies.","VTI":"Fund tracking a broad range of US stocks.","VXUS":"Fund holding stocks outside the US.","QQQ":"Fund focused on large Nasdaq-listed companies.","IWM":"Fund tracking smaller US companies.","DIA":"Fund tracking 30 large US companies.","BND":"Diversified bonds; affected by interest rates.","SGOV":"Short-term US government debt fund.","TLT":"Long-term US government bonds; sensitive to rate changes.","GLD":"Fund tracking gold prices.","BTC":"Digital asset with substantial price swings.","ETH":"Blockchain asset with substantial price swings.","ADBE":"Creative, document and marketing software.","PLTR":"Software for data analysis and operations.","QCOM":"Chips for phones, vehicles and connected devices.","CSCO":"Networking, security and collaboration products.","TGT":"Retail stores and online shopping.","LOW":"Products for home improvement and maintenance.","UBER":"Ride-hailing, delivery and freight services.","GM":"Cars, trucks and electric vehicles.","WFC":"Banking, lending and investment services.","C":"Consumer banking and global financial services.","GS":"Investment banking, trading and asset management.","SCHW":"Brokerage, banking and investment services.","LLY":"Develops and sells medicines.","TMO":"Laboratory equipment, supplies and research services.","ISRG":"Robotic systems for minimally invasive surgery.","SLB":"Technology and services for oil and gas producers.","SO":"Electricity and natural gas utility services.","RTX":"Aircraft components, aerospace and defense systems.","LMT":"Aerospace and defense systems.","WM":"Waste collection, recycling and disposal services.","SOL":"Token used to pay fees and secure the Solana network.","XRP":"Token used to move and exchange assets on the XRP Ledger.","ADA":"Token used to pay fees and secure the Cardano network.","DOGE":"Cryptocurrency for peer-to-peer payments that began as a meme.","AVAX":"Token used to pay fees and secure the Avalanche network.","LINK":"Token for services that bring outside data to blockchain applications.","LTC":"Cryptocurrency designed for peer-to-peer payments.","BCH":"Cryptocurrency derived from Bitcoin that uses larger transaction blocks.","SHY":"Bond fund holding short-term U.S. Treasuries.","IEF":"Bond fund holding intermediate-term U.S. Treasuries.","TIP":"Bond fund holding U.S. Treasuries tied to inflation.","LQD":"Bond fund holding investment-grade U.S. corporate debt.","HYG":"Bond fund holding below-investment-grade U.S. corporate debt.","MUB":"Bond fund holding investment-grade U.S. municipal debt.","BNDX":"Bond fund holding investment-grade debt issued outside the U.S., with currency hedging.","VTIP":"Bond fund holding short-term U.S. Treasuries tied to inflation."};
const CATEGORIES={"AAPL":"Technology","MSFT":"Technology","NVDA":"Technology","GOOGL":"Technology","META":"Technology","AMD":"Technology","AVGO":"Technology","ORCL":"Technology","CRM":"Technology","IBM":"Technology","INTC":"Technology","KO":"Consumer","PEP":"Consumer","PG":"Consumer","WMT":"Consumer","COST":"Consumer","AMZN":"Consumer","MCD":"Consumer","SBUX":"Consumer","NKE":"Consumer","TSLA":"Consumer","F":"Consumer","HD":"Consumer","DIS":"Consumer","NFLX":"Consumer","JPM":"Finance","BAC":"Finance","V":"Finance","MA":"Finance","AXP":"Finance","BRK.B":"Finance","JNJ":"Healthcare","PFE":"Healthcare","MRK":"Healthcare","ABBV":"Healthcare","ABT":"Healthcare","UNH":"Healthcare","XOM":"Energy","CVX":"Energy","COP":"Energy","NEE":"Energy","DUK":"Energy","CAT":"Industry","DE":"Industry","UNP":"Industry","UPS":"Industry","HON":"Industry","GE":"Industry","SPY":"Funds","VTI":"Funds","VXUS":"Funds","QQQ":"Funds","IWM":"Funds","DIA":"Funds","BND":"Bonds","SGOV":"Bonds","TLT":"Bonds","GLD":"Funds","BTC":"Crypto","ETH":"Crypto","ADBE":"Technology","PLTR":"Technology","QCOM":"Technology","CSCO":"Technology","TGT":"Consumer","LOW":"Consumer","UBER":"Consumer","GM":"Consumer","WFC":"Finance","C":"Finance","GS":"Finance","SCHW":"Finance","LLY":"Healthcare","TMO":"Healthcare","ISRG":"Healthcare","SLB":"Energy","SO":"Energy","RTX":"Industry","LMT":"Industry","WM":"Industry","SOL":"Crypto","XRP":"Crypto","ADA":"Crypto","DOGE":"Crypto","AVAX":"Crypto","LINK":"Crypto","LTC":"Crypto","BCH":"Crypto","SHY":"Bonds","IEF":"Bonds","TIP":"Bonds","LQD":"Bonds","HYG":"Bonds","MUB":"Bonds","BNDX":"Bonds","VTIP":"Bonds"};
const K=Object.keys(A), cryptoAsset=k=>A[k][1]==='crypto', num=n=>typeof n==='number'&&Number.isFinite(n), money=n=>num(n)?n.toLocaleString('en-US',{style:'currency',currency:'USD'}):'—', pct=n=>num(n)?(n>=0?'+':'')+n.toFixed(2)+'%':'—', time=n=>num(n)?new Date(n).toLocaleString():'—';
let q={},s=null,busy=false,theme='light',queue=Promise.resolve();
const cfg=()=>({style:'manual',ratio:80,mono:'SPY',auto:'hold'});
function weights(c){if(c.style==='manual')return {};if(c.style==='mono')return {[c.mono]:1};if(c.style==='three')return {VTI:.5,VXUS:.3,BND:.2};if(c.style==='equal')return {SPY:.2,VXUS:.2,BND:.2,AAPL:.2,BTC:.2};let v=c.ratio/100,r=1-v;return Object.fromEntries(Object.entries({SPY:r*.5,BND:r*.3,SGOV:r*.2,NVDA:v*.2,TSLA:v*.15,AAPL:v*.15,BTC:v*.35,ETH:v*.15}).filter(x=>x[1]>0))}
const status=t=>$('status').textContent=t, active=()=>s&&!s.ended&&Date.now()<s.start+30*DAY;
function openMarket(){let p=Object.fromEntries(new Intl.DateTimeFormat('en-US',{timeZone:'America/New_York',weekday:'short',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).formatToParts(new Date()).map(x=>[x.type,x.value]));let m=+p.hour*60+ +p.minute;return ['Mon','Tue','Wed','Thu','Fri'].includes(p.weekday)&&m>=570&&m<960}
const freshQuoteTime=(stamp,now=Date.now())=>num(stamp)&&now-stamp>=-60000&&now-stamp<=900000;
function quoteLabel(k,x,now=Date.now()){
  if(!x||!num(x.price)||x.price<=0||!num(x.time))return 'No quote';
  if(x.reference===true&&x.source==='IEX HIST')return now-x.time<=5*DAY&&now-x.time>=-60000?'IEX daily reference':'Older IEX reference';
  if(x.reference===true&&x.source==='Yahoo Finance')return !recentReference(x,now)?'Outdated market price':freshQuoteTime(x.time,now)?'Market price (may be delayed)':'Last reported market price';
  if(!freshQuoteTime(x.time,now))return 'Last known price';
  return cryptoAsset(k)?'Latest from Coinbase':'May be delayed';
}
const recentReference=(x,now=Date.now())=>num(x?.time)&&x.time>0&&now-x.time>=-60000&&now-x.time<=5*DAY;
function eligible(k,now=Date.now()){let x=q[k];if(!x||!num(x.price)||x.price<=0)return false;if(!cryptoAsset(k)&&x.reference===true&&['IEX HIST','Yahoo Finance'].includes(x.source))return recentReference(x,now);return freshQuoteTime(x.time,now)&&(cryptoAsset(k)||openMarket())}
function value(){if(!s)return NaN;if(s.ended)return s.history.at(-1)?.value??s.initial;let v=s.cash;for(let [k,n] of Object.entries(s.holdings)){if(!n)continue;let p=(q[k]||s.last[k])?.price;if(!num(p))return NaN;v+=n*p}return v}
function save(){const data=JSON.stringify({version:1,theme,state:s});try{localStorage.setItem(STORE,data);$('saved').textContent='Saved locally '+new Date().toLocaleTimeString()}catch(e){$('saved').textContent='Could not save on this device. Check browser storage.'}if(window.desktop?.save)queue=queue.catch(()=>{}).then(()=>window.desktop.save(data)).catch(e=>{$('saved').textContent='File save failed: '+e.message})}
function validate(d){if(d?.version!==1||!['light','dark'].includes(d.theme))throw Error('Invalid backup');let x=d.state;if(x===null)return d;if(!x||!num(x.initial)||x.initial<1||x.initial>1e8||!num(x.cash)||x.cash<0||!num(x.start)||!x.config||!['ratio','three','mono','equal','manual'].includes(x.config.style)||!K.includes(x.config.mono)||!num(x.config.ratio)||x.config.ratio<0||x.config.ratio>100||!['hold','daily','weekly'].includes(x.config.auto)||!Array.isArray(x.trades)||!Array.isArray(x.history)||!x.holdings||!x.last)throw Error('Invalid portfolio');for(let [k,n] of Object.entries(x.holdings))if(!K.includes(k)||!num(n)||n<0)throw Error('Invalid holding');for(let [k,v] of Object.entries(x.last))if(!K.includes(k)||!num(v.price)||v.price<=0||!num(v.time))throw Error('Invalid quote');if(x.history.some(z=>!num(z.time)||!num(z.value)||z.value<0)||x.trades.some(z=>!K.includes(z.symbol)||!num(z.qty)||!num(z.fill)||!num(z.fee)||!num(z.time)||!['buy','sell'].includes(z.side)))throw Error('Invalid history');return d}
function load(d){d=validate(d);s=d.state;theme=d.theme;document.documentElement.classList.toggle('dark',theme==='dark');$('theme').textContent=theme==='dark'?'Light mode':'Dark mode';if(s){$('capital').value=s.initial;s.config=cfg();delete s.rebalanced;if(s.bot){const bot=parseBot(s.bot,s);if(bot)s.bot=bot;else delete s.bot}}render();if(s)save()}
function finish(){if(!s||s.ended)return;stopStockBot('ended');s.ended=Date.now();save();render()}
function sample(force=false){if(!active())return;let v=value();if(!num(v))return;let now=Date.now();if(!s.bench&&eligible('SPY'))s.bench=q.SPY.price;let b=s.bench&&q.SPY?s.initial*q.SPY.price/s.bench:null;if(force||!s.history.length||now-s.history.at(-1).time>=60000)s.history.push({time:now,value:v,bench:b})}
function applyPracticeOrder(account,k,side,amount,quote,reason,now=Date.now()){
  const p=quote.price,fill=p*(side==='buy'?1.0005:.9995);
  const qty=side==='buy'?Math.min(amount,account.cash)/1.001/fill:Math.min(amount/fill,account.holdings[k]||0);
  const gross=qty*fill;
  if(gross<.00001)return false;
  const fee=gross*.001;
  account.cash=side==='buy'?Math.max(0,account.cash-gross-fee):account.cash+gross-fee;
  account.holdings[k]=Math.max(0,(account.holdings[k]||0)+(side==='buy'?qty:-qty));
  account.last[k]=quote;
  account.trades.push({time:now,symbol:k,side,qty,fill,fee,quotePrice:p,quoteTime:quote.time,
    source:quote.source||(cryptoAsset(k)?'Coinbase':'Market feed'),reason:quote.reference===true?reason+' (market reference)':reason});
  return true;
}
function order(k,side,amount,reason){
  if(!active())throw Error('Start an active experiment first.');
  if(!K.includes(k)||!['buy','sell'].includes(side)||!num(amount)||amount<=0||!eligible(k))throw Error('Order needs a fresh quote or a recent reported market price.');
  if(!applyPracticeOrder(s,k,side,amount,q[k],reason))throw Error('No available cash or holdings.');
}

const BOT_PLANS={aggressive:'Aggressive',moderate:'Moderate',defensive:'Defensive',smart:'SMART',three:'Three-fund mix',equal:'Equal-weight mix',hold:'Keep copied holdings'};
const BOT_MODE_TARGETS={
  aggressive:{QQQ:.35,VTI:.30,VXUS:.20,BTC:.15},
  moderate:{VTI:.50,VXUS:.30,BND:.20},
  defensive:{VTI:.30,BND:.50,SGOV:.20}
};
function smartRisk(key){return CATEGORIES[key]+' / '+A[key][1]}
function inferBotStyle(cash,holdings,last,total){
  const weights={},groups={Cash:cash/total};
  for(const [key,qty] of Object.entries(holdings)){
    if(qty<=0||!num(last[key]?.price))continue;
    const share=qty*last[key].price/total;
    weights[key]=share;
    const label=CATEGORIES[key];
    groups[label]=(groups[label]||0)+share;
  }
  const labels=Object.entries(groups).filter(([,v])=>v>=.005).sort((a,b)=>b[1]-a[1])
    .map(([k,v])=>Math.round(v*100)+'% '+k.toLowerCase());
  return {cash:cash/total,weights,label:labels.join(' · ')};
}
// Compare a small set of liquid practice assets in the same category
// and risk class. Only one bounded tilt can be applied per cycle.
function smartPeerKeys(weights){
  const peers=new Set();
  for(const [key] of Object.entries(weights).sort((a,b)=>b[1]-a[1]).slice(0,6)){
    for(const peer of K.filter(k=>k!==key&&smartRisk(k)===smartRisk(key)).slice(0,3))peers.add(peer);
  }
  return [...peers];
}
function smartTargets(style,assets){
  const target={...style.weights};
  const facts=Object.fromEntries(assets.filter(x=>!x.caution&&num(x.trend)&&num(x.volatility)).map(x=>[x.key,x]));
  let best=null;
  for(const [from,weight] of Object.entries(style.weights)){
    if(!facts[from]||weight<.02)continue;
    for(const [to,row] of Object.entries(facts)){
      if(from===to||smartRisk(from)!==smartRisk(to)||row.volatility>facts[from].volatility*1.10+.10)continue;
      const edge=(row.trend-2*row.volatility)-(facts[from].trend-2*facts[from].volatility);
      if(edge<2||best&&edge<=best.edge)continue;
      best={from,to,edge,share:Math.min(.05,weight*.25)};
    }
  }
  if(best){
    target[best.from]-=best.share;
    target[best.to]=(target[best.to]||0)+best.share;
  }
  return {target,tilt:best};
}
const BOT_CADENCE={once:'Once, then hold',daily:'Daily',weekly:'Weekly'};
const BOT_STATUS={holding:'Holding the copied investments.',waiting:'Waiting for newer prices before the first adjustment.',
  delayed:'Missing a usable new quote. No bot trades placed.',history:'Not enough recent price history. No bot trades placed.',
  review:'Unusually large price move. The bot is waiting for another daily observation.',adjusted:'Practice portfolio adjusted.',aligned:'No adjustment was needed.',stopped:'Bot stopped.',ended:'Practice finished.'};
function parseBot(x,session){
  if(!x||!Object.hasOwn(BOT_PLANS,x.plan)||!Object.hasOwn(BOT_CADENCE,x.cadence)||
    !num(x.started)||x.started<session.start||x.started>=session.start+30*DAY||
    !num(x.startValue)||x.startValue<=0||!num(x.cash)||x.cash<0||
    !x.holdings||!x.last||!Array.isArray(x.trades)||!num(x.lastCycle)||x.lastCycle<0||
    !Object.hasOwn(BOT_STATUS,x.status))return null;
  for(const [key,n] of Object.entries(x.holdings))if(!K.includes(key)||!num(n)||n<0)return null;
  for(const [key,quote] of Object.entries(x.last))if(!K.includes(key)||!num(quote?.price)||quote.price<=0||!num(quote.time))return null;
  if(x.trades.some(t=>!t||!K.includes(t.symbol)||!num(t.qty)||t.qty<=0||!num(t.fill)||t.fill<=0||!num(t.fee)||t.fee<0||!num(t.time)||!['buy','sell'].includes(t.side)))return null;
  if(x.closed&&(!num(x.closed.time)||!num(x.closed.botWorth)||!num(x.closed.playerWorth)))return null;
  if(x.plan==='smart'){
    const style=x.style;
    if(!style||!num(style.cash)||style.cash<0||style.cash>1||!style.weights||typeof style.label!=='string'||
      Object.entries(style.weights).some(([k,v])=>!K.includes(k)||!num(v)||v<=0||v>1)||
      Math.abs(style.cash+Object.values(style.weights).reduce((a,b)=>a+b,0)-1)>1e-7)return null;
  }
  return x;
}
function startStockBot(plan,cadence,now=Date.now()){
  if(!s||s.ended||now>=s.start+30*DAY||!Object.hasOwn(BOT_PLANS,plan)||!Object.hasOwn(BOT_CADENCE,cadence)||s.bot&&!s.bot.closed)return false;
  const startValue=value();
  if(!num(startValue)||startValue<=0)return false;
  const holdings={...s.holdings},last={};
  for(const key of Object.keys(holdings)){
    const quote=q[key]||s.last[key];
    if(num(quote?.price)&&num(quote.time))last[key]={...quote};
  }
  const style=plan==='smart'?inferBotStyle(s.cash,holdings,last,startValue):null;
  s.bot={started:now,startValue,cash:s.cash,holdings,last,plan,cadence,style,trades:[],lastCycle:0,closed:null,
    status:plan==='hold'||style&&style.cash===1?'holding':'waiting'};
  return true;
}
function botValue(bot){
  if(bot.closed)return bot.closed.botWorth;
  let v=bot.cash;
  for(const [key,n] of Object.entries(bot.holdings)){
    if(n<=0)continue;
    const p=(q[key]||bot.last[key])?.price;
    if(!num(p))return NaN;
    v+=n*p;
  }
  return v;
}
function stopStockBot(reason='stopped',now=Date.now()){
  const bot=s?.bot;
  if(!bot||bot.closed)return false;
  const botWorth=botValue(bot),playerWorth=value();
  if(!num(botWorth)||!num(playerWorth))return false;
  bot.closed={time:now,botWorth,playerWorth};
  for(const key of Object.keys(bot.holdings)){
    const quote=q[key]||bot.last[key];
    if(quote)bot.last[key]={...quote};
  }
  bot.status=reason;
  return true;
}
function botNewsFor(articles,keys,now){
  const headlines=[];
  for(const article of articles||[]){
    if(!num(article?.publishedAt)||article.publishedAt>now||now-article.publishedAt>2*DAY)continue;
    const title=article.headline;
    if(typeof title!=='string')continue;
    const tokens=title.match(/[A-Za-z.]+/g)||[];
    const plain=' '+title.toLowerCase().replace(/[^a-z0-9]+/g,' ')+' ';
    const mentioned=keys.filter(k=>{
      const name=A[k][0].toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
      return (k.length>=3&&tokens.includes(k))||title.includes('$'+k+' ')||title.includes('('+k+')')||
        (name.length>=4&&plain.includes(' '+name+' '));
    });
    const macro=/\b(federal reserve|fed|inflation|interest rates?|treasury yields|jobs report)\b/i.test(title);
    if(mentioned.length||macro)headlines.push({...article,symbols:mentioned,macro});
  }
  return headlines.sort((a,b)=>b.publishedAt-a.publishedAt).slice(0,12);
}
async function readStockBotEvidence(keys,now){
  let articles=[];
  try{articles=window.StockNews?.validArticles(JSON.parse(localStorage.getItem('smp-news-v1')),now)||[]}catch{}
  const headlines=botNewsFor(articles,keys,now);
  const observations=await Promise.allSettled(keys.map(key=>holdingPriceHistory(key,now)));
  return compileBotEvidence(keys,observations,headlines,now);
}
function compileBotEvidence(keys,observations,headlines,now){
  const assets=keys.map((key,i)=>{
    const points=observations[i]?.status==='fulfilled'?observations[i].value:[];
    const last=points.at(-1),prev=points.at(-2),first=points[0];
    const price=q[key].price,stamp=q[key].time;
    const enough=points.length>=5&&last&&now-last.time<=5*DAY;
    const kind=CATEGORIES[key];
    const sessionDay=globalThis.window?.StockHistoryEvents?.sessionDay||((t)=>new Date(t).toISOString().slice(0,10));
    const base=last&&sessionDay(last.time,kind)===sessionDay(stamp,kind)?prev:last;
    const change=enough&&base?.value>0?(price/base.value-1)*100:null;
    const trend=enough&&first?.value>0?(price/first.value-1)*100:null;
    const daily=points.slice(1).map((row,j)=>(row.value/points[j].value-1)*100).filter(num);
    const volatility=enough&&daily.length?Math.sqrt(daily.reduce((n,x)=>n+x*x,0)/daily.length):null;
    const gate=kind==='Crypto'?7:kind==='Bonds'?1:kind==='Funds'?2:4;
    const related=headlines.some(article=>article.symbols.includes(key)&&now-article.publishedAt<=36*3600000);
    return {key,price,stamp,count:points.length,change,trend,volatility,
      caution:num(change)&&(Math.abs(change)>=2*gate||(related&&Math.abs(change)>=gate))};
  });
  return {time:now,assets,headlines};
}
async function tickStockBot(now=Date.now(),evidence=readStockBotEvidence){
  const bot=s?.bot;
  if(!bot||bot.closed||s.ended||now>=s.start+30*DAY)return false;
  for(const key of Object.keys(bot.holdings))if(q[key])bot.last[key]={...q[key]};
  if(bot.plan==='hold'||bot.style?.cash===1)return false;
  const interval=bot.cadence==='daily'?DAY:bot.cadence==='weekly'?7*DAY:Infinity;
  if(bot.lastCycle&&now-bot.lastCycle<interval)return false;
  if(now-bot.started<300000)return false;
  const smart=bot.plan==='smart';
  let target=smart?bot.style.weights:BOT_MODE_TARGETS[bot.plan]||weights({style:bot.plan});
  const keys=[...new Set([...Object.keys(target),...Object.keys(bot.holdings).filter(k=>bot.holdings[k]>0)])];
  const cutoff=Math.max(bot.started,bot.lastCycle||0);
  // A full cycle uses only quotes published since the prior decision.
  // If one is missing, leave the entire bot allocation unchanged.
  if(!keys.every(k=>eligible(k,now)&&q[k].time>cutoff)){
    bot.status='delayed';return false;
  }
  const peers=smart?smartPeerKeys(target).filter(k=>!keys.includes(k)&&eligible(k,now)&&q[k].time>cutoff):[];
  const facts=await evidence([...keys,...peers],now);
  const checkedAt=Math.max(Date.now(),now);
  if(!s||s.bot!==bot||bot.closed||s.ended||checkedAt>=s.start+30*DAY)return false;
  const stillUsable=k=>eligible(k,checkedAt)&&q[k].time>cutoff;
  if(!keys.every(stillUsable)){bot.status='delayed';return false}
  bot.review=facts;
  const inputs=facts.assets.filter(row=>keys.includes(row.key));
  if(inputs.length<keys.length||inputs.some(row=>!num(row.change)||!num(row.trend))){bot.status='history';return false}
  if(inputs.some(row=>row.caution)){bot.status='review';return false}
  let tilt=null;
  if(smart){
    ({target,tilt}=smartTargets(bot.style,facts.assets.filter(row=>stillUsable(row.key))));
    for(const k of Object.keys(target))if(!keys.includes(k))keys.push(k);
    bot.review.decision=tilt?'Small shift from '+tilt.from+' to '+tilt.to+' within the same asset group.':'No comparable asset cleared the improvement check.';
    if(!tilt){bot.lastCycle=now;bot.status='aligned';return true}
  }
  const total=botValue(bot);
  if(!num(total)||total<=0)return false;
  const before=bot.trades.length,minimum=smart?1:.02;
  const reason='Stock Bot: '+BOT_PLANS[bot.plan]+(tilt?' · '+tilt.from+' → '+tilt.to:'');
  for(const key of keys){
    const spare=(bot.holdings[key]||0)*q[key].price-total*(target[key]||0);
    if(spare>minimum)applyPracticeOrder(bot,key,'sell',spare*.9995,q[key],reason,now);
  }
  const needs=keys.map(key=>[key,Math.max(0,total*(target[key]||0)-(bot.holdings[key]||0)*q[key].price)]).filter(x=>x[1]>minimum);
  const wanted=needs.reduce((n,[,delta])=>n+delta,0),budget=Math.min(wanted,Math.max(0,bot.cash-total*(bot.style?.cash||0)));
  for(const [key,delta] of needs)if(budget>0)applyPracticeOrder(bot,key,'buy',budget*delta/wanted,q[key],reason,now);
  bot.lastCycle=now;
  bot.status=bot.trades.length>before?'adjusted':'aligned';
  return true;
}
function renderStockBotEvidence(review){
  const panel=$('bot-context'),list=$('bot-news-list');
  panel.hidden=!review;
  list.replaceChildren();
  if(!review)return;
  $('bot-evidence-stamp').textContent='Checked '+time(review.time)+'. '+(review.decision?review.decision+' ':'')+'Headlines provide context, not buy or sell signals.';
  rows('bot-context-rows',(Array.isArray(review.assets)?review.assets:[]).slice(0,100).map(x=>[
    x.key,money(x.price),time(x.stamp),pct(x.trend),x.caution?'Waiting after large move':num(x.change)?'Checked':'Too little recent history'
  ]));
  for(const x of (Array.isArray(review.headlines)?review.headlines:[]).slice(0,12)){
    let url;
    try{url=new URL(x.url);if(url.protocol!=='https:'||url.username||url.password)continue}catch{continue}
    const item=document.createElement('li'),link=document.createElement('a');
    link.href=url.href;link.target='_blank';link.rel='noopener noreferrer';
    link.textContent=x.headline;
    const context=Array.isArray(x.symbols)&&x.symbols.length?x.symbols.join(', '):'Market context';
    item.append(link,document.createTextNode(' · '+x.source+' · '+context));
    list.append(item);
  }
  $('bot-news-empty').hidden=list.childElementCount>0;
}
function renderStockBot(){
  const bot=s?.bot,button=$('bot-start'),enabled=active()&&(!bot||!!bot.closed);
  const plan=$('bot-plan'),cadence=$('bot-cadence');
  button.disabled=!enabled;
  button.textContent=bot?.closed?'Restart from my investments':'Start Stock Bot';
  plan.disabled=!enabled;
  cadence.disabled=!enabled||plan.value==='hold';
  $('bot-plan-explanation').textContent=({
    aggressive:'85% stock funds, including extra Nasdaq exposure, and 15% Bitcoin.',
    moderate:'80% stock funds and 20% bonds.',
    defensive:'30% stock funds and 70% bond and Treasury bill funds.',
    smart:'Learn from the starting mix. Keep its cash and asset-group weights; compare similar investments using recent returns and volatility.',
    three:'50% U.S. stocks, 30% international stocks, 20% bonds.',
    equal:'20% each in U.S. stocks, international stocks, bonds, Apple and Bitcoin.',
    hold:'Keep the same holdings and cash without placing bot trades.'
  })[enabled?plan.value:bot?.plan||plan.value]||'';
  $('bot-stop').hidden=!bot||!!bot.closed||!active();
  $('bot-status').textContent=!s?'Start a practice first.':bot?BOT_STATUS[bot.status]:s.ended?'Start a new practice to use Stock Bot.':'Starts with exactly your current cash and investments.';
  $('bot-results').hidden=!bot;
  if(!bot)return;
  const current=botValue(bot),person=bot.closed?.playerWorth??value();
  $('bot-opening').textContent=money(bot.startValue);
  $('bot-balance').textContent=money(current);
  $('bot-cash').textContent=money(bot.cash);
  function showReturn(id,amount){
    const el=$(id),change=amount-bot.startValue;
    el.textContent=num(amount)?money(change)+' ('+pct(change/bot.startValue*100)+')':'—';
    el.className=change>0?'up':change<0?'down':'';
  }
  showReturn('bot-return',current);
  showReturn('bot-user-return',person);
  renderStockBotEvidence(bot.review);
  $('bot-style-label').hidden=!bot.style;
  $('bot-style-label').textContent=bot.style?'Inferred style at start: '+bot.style.label:'';
  $('bot-plan-label').textContent=BOT_PLANS[bot.plan]+(bot.plan==='hold'?'':' · '+BOT_CADENCE[bot.cadence]);
  rows('bot-holdings',Object.entries(bot.holdings).filter(([,n])=>n>0).map(([key,n])=>{
    const price=(bot.closed?bot.last[key]:(q[key]||bot.last[key]))?.price;
    return [key,Number(n.toFixed(6)).toString(),money(n*price)];
  }));
  rows('bot-trades',bot.trades.slice(-100).reverse().map(t=>[
    time(t.time),t.side==='buy'?'Buy':'Sell',t.symbol,money(t.qty*t.fill),money(t.fee),num(t.quoteTime)?time(t.quoteTime):'—',t.reason
  ]));
}
function initStockBot(){
  $('bot-plan').addEventListener('change',renderStockBot);
  $('bot-start').addEventListener('click',()=>{
    if(s?.bot?.closed&&!window.confirm('Start a new Stock Bot comparison? This replaces the previous bot results, not your portfolio.'))return;
    if(!startStockBot($('bot-plan').value,$('bot-cadence').value)){
      $('bot-status').textContent='Can’t start without a current value for your investments. Refresh prices and try again.';
      return;
    }
    save();renderStockBot();
  });
  $('bot-stop').addEventListener('click',()=>{if(stopStockBot()){save();renderStockBot()}});
}
async function get(url,headers={}){let r=await fetch(url,{headers,signal:AbortSignal.timeout(12000),cache:'no-store'});if(!r.ok)throw Error('HTTP '+r.status);return r.json()}
const MARKET_FEED='https://raw.githubusercontent.com/Unborne-Fetus/Stock-Market-Practice/market-data/market.json';
let feed=null,feedAt=0,feedRequest=null;
async function marketFeed(){if(feed&&Date.now()-feedAt<60000)return feed;if(feedRequest)return feedRequest;feedRequest=get(MARKET_FEED+'?t='+Math.floor(Date.now()/60000)).then(d=>{if(d?.version!==1||!d.quotes||typeof d.quotes!=='object')throw Error('Market feed unavailable');feed=d;feedAt=Date.now();return d}).finally(()=>{feedRequest=null});return feedRequest}
function stockQuote(data,k){let x=data?.quotes?.[k];if(!x||!num(x.price)||x.price<=0||!num(x.time)||x.time<=0||x.time>Date.now()+60000)throw Error('Price unavailable');const source=x.source||data.source;return {price:x.price,time:x.time,change:num(x.change)?x.change:null,source,reference:['IEX HIST','Yahoo Finance'].includes(source)&&x.reference===true}}
async function quote(k){if(cryptoAsset(k)){let u='https://api.exchange.coinbase.com/products/'+k+'-USD/',r=await get(u+'ticker');let p=+r.price,t=Date.parse(r.time);if(!(p>0)||!num(t))throw Error('Invalid quote');let change=null;try{let z=await get(u+'stats');if(+z.open>0)change=(p/+z.open-1)*100}catch{}return {price:p,time:t,change}}return stockQuote(await marketFeed(),k)}
async function refresh(){if(busy)return;busy=true;$('refresh').disabled=true;try{const update=async k=>{q[k]=await quote(k);if(s&&!s.ended)s.last[k]=q[k]};
// The shared stock/bond feed and Coinbase settle independently. Display
// available non-crypto quotes without waiting for slow crypto batches.
const other=Promise.allSettled(K.filter(k=>!cryptoAsset(k)).map(update)).then(results=>{
  if(results.some(result=>result.status==='fulfilled'))render();
  return results;
});
const crypto=K.filter(cryptoAsset);
const cryptoWork=(async()=>{
  const results=[];
  for(let i=0;i<crypto.length;i+=3)results.push(...await Promise.allSettled(crypto.slice(i,i+3).map(update)));
  return results;
})();
const [otherResults,cryptoResults]=await Promise.all([other,cryptoWork]);
const results=[...otherResults,...cryptoResults];if(s&&!s.ended&&Date.now()>=s.start+30*DAY)finish();if(active()){await tickStockBot();sample();save()}let count=results.filter(x=>x.status==='fulfilled').length;status(count===K.length?'Prices updated.':count===0?'Prices temporarily unavailable. Retrying automatically.':count+' prices updated. Some prices are unavailable.');}catch(e){status(e.message)}finally{busy=false;$('refresh').disabled=false;render()}}
function rows(id,data){let body=$(id);body.replaceChildren();let empty={holdings:[4,'No investments yet. Buy an asset to get started.'],trades:[4,'No activity yet.'],historyRows:[2,'No price history loaded.'],'bot-holdings':[3,'No investments yet.'],'bot-trades':[7,'No bot trades yet.']};if(!data.length&&empty[id]){let tr=document.createElement('tr'),td=document.createElement('td');td.colSpan=empty[id][0];td.className='empty-row';td.textContent=empty[id][1];tr.append(td);body.append(tr);return}for(let cells of data){let tr=document.createElement('tr');for(let [i,val] of cells.entries()){let td=document.createElement('td');td.textContent=String(val??'—');if(id==='quotes'&&i===1){let stamp=document.createElement('small');stamp.className='quote-label';stamp.textContent=quoteLabel(cells[0],q[cells[0]]);if(q[cells[0]])td.title=(q[cells[0]].source||'Coinbase')+' · '+time(q[cells[0]].time);td.append(stamp)}if(id==='quotes'&&i===2&&num(q[cells[0]]?.change))td.className=q[cells[0]].change>=0?'up':'down';if(id==='quotes'&&i===0){let name=document.createElement('span'),b=document.createElement('button'),detail=document.createElement('small');name.className='asset-name';b.type='button';b.textContent=A[val][0]+' ('+val+')';b.addEventListener('click',()=>researchAsset(val));detail.className='asset-description';detail.textContent=DESCRIPTIONS[val];name.append(b);td.replaceChildren(name,detail)}if(id==='trades'&&i===1)td.className=val==='Buy'?'up':'down';tr.append(td)}if(id==='quotes')tr.addEventListener('click',e=>{if(e.target.tagName!=='BUTTON')researchAsset(cells[0])});body.append(tr)}}
const chartTraces=new Map();
function plotGeometry(svg, prices) {
  const compact=window.matchMedia('(max-width: 760px)').matches;
  const w=svg.clientWidth>0?svg.clientWidth:900;
  const h=svg.clientHeight>0?svg.clientHeight:160;
  const pad=compact?15:8;
  let lo=Math.min(...prices),hi=Math.max(...prices);
  if(hi===lo){lo-=1;hi+=1}
  svg.setAttribute('viewBox','0 0 '+w+' '+h);
  return {x:(i,length)=>pad+i*(w-2*pad)/Math.max(1,length-1),y:n=>h-pad-(n-lo)/(hi-lo)*(h-2*pad)};
}
// Group equally colored runs into paths so long charts stay cheap to draw.
// Average cost of the units still held. Sell proceeds are not part of
// this unrealized return; selling units removes their proportional cost.
function holdingPerformance(state,key,quote) {
  const quantity=state?.holdings?.[key];
  if(!num(quantity)||quantity<=0)return null;
  const price=quote?.price;
  const worth=num(price)&&price>0?quantity*price:null;
  let units=0,cost=0,complete=true;
  for(const t of state.trades||[]){
    if(t.symbol!==key)continue;
    if(!num(t.qty)||t.qty<=0||!num(t.fill)||t.fill<=0||!num(t.fee)||t.fee<0){complete=false;break}
    if(t.side==='buy'){units+=t.qty;cost+=t.qty*t.fill+t.fee}
    else if(t.side==='sell'&&units>0&&t.qty<=units+1e-9){
      const remaining=Math.max(0,units-t.qty);
      cost*=remaining/units;units=remaining;
    }else{complete=false;break}
  }
  const basis=complete&&Math.abs(units-quantity)<=Math.max(1e-12,quantity*1e-9)&&num(cost)&&cost>0?cost:null;
  const gain=basis!==null&&worth!==null?worth-basis:null;
  return {quantity,worth,basis,average:basis===null?null:basis/quantity,gain,percent:gain===null?null:gain/basis*100};
}

const portfolioChartLabel='Observed portfolio value. Rising sections are green; falling sections are red. Dashed gray is the S&P 500.';
const holdingHistories=new Map();
let holdingChartKey=null,holdingChartRequest=0,holdingChartTimer=null;
function renderPortfolioChart(){
  const history=s?.history||[];
  $('portfolio-chart-caption').textContent='Total portfolio value';
  $('portfolio-benchmark').hidden=false;
  $('chart').setAttribute('aria-label',portfolioChartLabel);
  chart('chart',[history.map(x=>x.value),history.map(x=>x.bench)]);
}
function stopHoldingChart(){
  if(holdingChartKey===null)return;
  holdingChartKey=null;
  ++holdingChartRequest;
  clearTimeout(holdingChartTimer);
  renderPortfolioChart();
}
function holdingPriceHistory(key,now=Date.now()){
  const cached=holdingHistories.get(key);
  if(cached&&now<cached.until)return cached.request;
  const since=now-30*DAY;
  const request=(async()=>{
    const audit=window.StockHistoryEvents;
    const observed=raw=>audit.observations((Array.isArray(raw)?raw:[]).filter(r=>Array.isArray(r)&&num(r[0])&&r[0]>=since&&r[0]<=now&&num(r[1])&&r[1]>0),CATEGORIES[key]);
    let points;
    if(cryptoAsset(key)){
      const url='https://api.exchange.coinbase.com/products/'+key+'-USD/candles?granularity=86400';
      const candles=await get(url+'&start='+encodeURIComponent(new Date(since).toISOString())+'&end='+encodeURIComponent(new Date(now).toISOString()));
      if(!Array.isArray(candles))throw Error('Price history unavailable');
      points=observed(candles.filter(Array.isArray).map(c=>[c[0]*1000,c[4]]));
    }else{
      const recent=(await marketFeed().catch(()=>null))?.history?.[key];
      points=observed(recent);
      if(points.length<2)points=observed(await longHistory(key));
    }
    if(points.length<2)throw Error('Not enough recent prices');
    return points;
  })();
  const entry={until:now+300000,request,points:null};
  holdingHistories.set(key,entry);
  request.then(points=>{entry.points=points},()=>{if(holdingHistories.get(key)===entry)holdingHistories.delete(key)});
  return request;
}
function showHoldingChart(key){
  if(holdingChartKey===key)return;
  holdingChartKey=key;
  const id=++holdingChartRequest;
  clearTimeout(holdingChartTimer);
  const caption=$('portfolio-chart-caption'),svg=$('chart');
  $('portfolio-benchmark').hidden=true;
  function draw(points){
    if(id!==holdingChartRequest)return;
    const first=points[0],last=points.at(-1);
    const range=window.StockHistoryEvents.formatDay(first.date)+' – '+window.StockHistoryEvents.formatDay(last.date);
    caption.textContent=key+' · Market price · '+range+' · '+pct((last.value/first.value-1)*100);
    svg.setAttribute('aria-label',key+' market price from '+range+', '+money(first.value)+' to '+money(last.value));
    chart('chart',[points.map(p=>p.value)]);
  }
  const cached=holdingHistories.get(key);
  if(cached?.points&&cached.until>Date.now()){draw(cached.points);return}
  caption.textContent=key+' · Loading 30-day price history…';
  svg.setAttribute('aria-label',key+' price history is loading');
  chart('chart',[]);
  holdingChartTimer=setTimeout(async()=>{
    try{
      draw(await holdingPriceHistory(key));
    }catch{
      if(id!==holdingChartRequest)return;
      caption.textContent=key+' · Recent price history unavailable';
      svg.setAttribute('aria-label',caption.textContent);
    }
  },120);
}

let holdingAnchor=null,holdingPinned=false;
function hideHoldingPerformance(restoreChart=true){
  const tip=$('holding-performance');
  if(holdingAnchor){
    holdingAnchor.setAttribute('aria-expanded','false');
    holdingAnchor.removeAttribute('aria-describedby');
  }
  holdingAnchor=null;holdingPinned=false;
  tip.hidden=true;
  if(restoreChart)stopHoldingChart();
}
function showHoldingPerformance(button,key,detail,quote,pinned=false){
  const tip=$('holding-performance');
  if(holdingAnchor!==button)hideHoldingPerformance(false);
  holdingAnchor=button;holdingPinned=pinned;
  showHoldingChart(key);
  const title=document.createElement('strong');
  title.textContent=A[key][0]===key?key:A[key][0]+' ('+key+')';
  const summary=document.createElement('strong');
  if(detail.gain===null){
    summary.textContent=detail.worth===null?'Price unavailable':'Purchase history unavailable';
    summary.className='muted';
  }else{
    const displayGain=Math.round(detail.gain*100)/100||0;
    summary.className=displayGain>0?'up':displayGain<0?'down':'';
    summary.textContent=(displayGain>0?'+':'')+money(displayGain)+' ('+pct(detail.percent)+')';
  }
  const description=document.createElement('small');
  description.textContent='Change in value for the units you still own';
  const numbers=document.createElement('dl');
  for(const [label,val] of [['Worth',detail.worth],['Total cost',detail.basis],['Average cost / unit',detail.average]]){
    const labelNode=document.createElement('dt'),valueNode=document.createElement('dd');
    labelNode.textContent=label;valueNode.textContent=money(val);numbers.append(labelNode,valueNode);
  }
  const footer=document.createElement('small');
  footer.textContent=num(quote?.time)?'Price as of '+time(quote.time):'No price timestamp';
  tip.replaceChildren(title,summary,description,numbers,footer);
  tip.hidden=false;
  button.setAttribute('aria-expanded','true');
  button.setAttribute('aria-describedby',tip.id);
  const rect=button.closest('tr').getBoundingClientRect(),w=tip.offsetWidth,h=tip.offsetHeight;
  const bottom=window.innerHeight-8;
  const top=rect.bottom+h+8<=bottom?rect.bottom+5:rect.top-h-5;
  tip.style.left=Math.max(8,Math.min(rect.left,window.innerWidth-w-8))+'px';
  tip.style.top=Math.max(8,Math.min(top,bottom-h))+'px';
}

function holdingChangeLine(detail){
  const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
  const line=document.createElementNS(svg.namespaceURI,'path');
  const direction=Math.sign(Math.round(detail.gain*100));
  const end=direction>0?3:direction<0?13:8;
  svg.setAttribute('viewBox','0 0 26 16');svg.setAttribute('class','holding-change-line');
  svg.setAttribute('role','img');svg.setAttribute('aria-label',direction>0?'Worth increased':direction<0?'Worth decreased':'Worth unchanged');
  line.setAttribute('class','chart-trace '+(direction>0?'chart-gain':direction<0?'chart-loss':'chart-flat'));
  line.setAttribute('d','M 2 8 L 24 '+end);
  svg.append(line);return svg;
}

function renderHoldings(){
  hideHoldingPerformance();
  const held=Object.entries(s?.holdings||{}).filter(([,quantity])=>quantity>1e-9);
  $('holding-performance-hint').hidden=!held.length;
  if(!held.length){rows('holdings',[]);return}
  const body=$('holdings');body.replaceChildren();
  for(const [key,quantity] of held){
    const quote=s.ended?s.last[key]:(q[key]||s.last[key]);
    const detail=holdingPerformance(s,key,quote);
    const row=document.createElement('tr'),name=document.createElement('td'),button=document.createElement('button');
    button.type='button';button.className='holding-trigger';button.textContent=key;
    button.setAttribute('aria-label',key+' position performance');
    button.setAttribute('aria-controls','holding-performance');
    button.setAttribute('aria-expanded','false');
    name.append(button);row.append(name);
    for(const value of [Number(quantity.toFixed(6)).toString(),money(detail.basis),money(detail.worth)]){
      const cell=document.createElement('td');cell.textContent=value;row.append(cell);
    }
    if(detail.gain!==null)row.lastElementChild.append(holdingChangeLine(detail));
    row.addEventListener('pointerenter',e=>{
      if(e.pointerType==='mouse'&&!holdingPinned)showHoldingPerformance(button,key,detail,quote);
    });
    row.addEventListener('pointerleave',()=>{
      if(holdingAnchor===button&&!holdingPinned&&!button.matches(':focus-visible'))hideHoldingPerformance();
    });
    button.addEventListener('focus',()=>{
      if(button.matches(':focus-visible'))showHoldingPerformance(button,key,detail,quote);
    });
    button.addEventListener('blur',()=>{
      if(holdingAnchor===button)hideHoldingPerformance();
    });
    button.addEventListener('click',()=>{
      if(holdingAnchor===button&&holdingPinned)hideHoldingPerformance();
      else showHoldingPerformance(button,key,detail,quote,true);
    });
    body.append(row);
  }
}

function initHoldingPerformance(){
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&holdingAnchor)hideHoldingPerformance()});
  document.addEventListener('click',e=>{if(holdingAnchor&&!e.target.closest('.holding-trigger'))hideHoldingPerformance()});
  function dismissPositionedTip(){
    if(!holdingAnchor)return;
    if(holdingPinned)$('holding-performance').hidden=true;
    else hideHoldingPerformance();
  }
  window.addEventListener('scroll',dismissPositionedTip,true);
  window.addEventListener('resize',dismissPositionedTip);
  window.addEventListener('hashchange',()=>{if(holdingAnchor)hideHoldingPerformance()});
}

function chartPaths(values,plot,benchmark=false) {
  const paths={};
  let last=null,lastTone=null;
  for(let i=0;i<values.length;i++){
    const v=values[i];
    if(!num(v)){last=null;lastTone=null;continue}
    const point=plot.x(i,values.length).toFixed(2)+' '+plot.y(v).toFixed(2);
    if(last){
      const tone=benchmark?'benchmark':v>last.value?'gain':v<last.value?'loss':'flat';
      const commands=paths[tone]||=[];
      if(lastTone!==tone)commands.push('M'+last.point);
      commands.push('L'+point);
      lastTone=tone;
    }
    last={point,value:v};
  }
  return paths;
}
function chart(id,series) {
  chartTraces.set(id,series);
  const el=$(id),vals=series.flat().filter(num);
  el.replaceChildren();
  if(vals.length<2)return;
  const plot=plotGeometry(el,vals);
  for(let i=series.length-1;i>=0;i--){
    for(const [tone,commands] of Object.entries(chartPaths(series[i],plot,i>0))){
      const p=document.createElementNS('http://www.w3.org/2000/svg','path');
      p.setAttribute('class','chart-trace chart-'+tone);
      p.setAttribute('d',commands.join(' '));
      el.append(p);
    }
  }
}

const ASSET_TABS={market:{title:'Stocks and funds',picker:'Find a stock',first:'AAPL'},crypto:{title:'Cryptocurrencies',picker:'Find crypto',first:'BTC'},bonds:{title:'Bond funds',picker:'Find a bond fund',first:'BND'}};
const MAIN_TABS=['trade','market','crypto','bonds','class'];
const assetTab=k=>CATEGORIES[k]==='Crypto'?'crypto':CATEGORIES[k]==='Bonds'?'bonds':'market';
let activeAssetTab=null;
const assetTabSelections={};
function syncAssetTab(tab){
  if(activeAssetTab===tab)return false;
  const symbol=$('historySymbol');
  if(activeAssetTab&&symbol.value)assetTabSelections[activeAssetTab]=symbol.value;
  activeAssetTab=tab;
  $('page-'+tab).prepend($('asset-workspace'));
  const info=ASSET_TABS[tab];
  $('asset-panel-heading').textContent=info.title;
  $('browse-stocks').textContent=info.picker;
  $('congress-details').hidden=tab!=='market';
  $('open-congress').hidden=tab!=='market';
  $('asset-category-label').hidden=tab!=='market';
  $('asset-search').value='';
  $('asset-category').value='All';
  symbol.replaceChildren();
  for(const key of K.filter(k=>assetTab(k)===tab)){
    const option=document.createElement('option');
    option.value=key;option.textContent=key+' — '+A[key][0];symbol.append(option);
  }
  symbol.value=assetTabSelections[tab]||info.first;
  renderMarket();
  return true;
}
function matchingAssets(search='',category='All',tab=null){let term=search.trim().toLowerCase();return K.filter(k=>(!tab||assetTab(k)===tab)&&(category==='All'||CATEGORIES[k]===category)&&(!term||(k+' '+A[k][0]+' '+CATEGORIES[k]+' '+DESCRIPTIONS[k]).toLowerCase().includes(term)))}
function renderResearchQuote(){
  const k=$('historySymbol').value,x=q[k];
  $('research-price').textContent=money(x?.price);
  $('research-change').textContent=pct(x?.change);
  $('research-change').className=num(x?.change)?(x.change>=0?'up':'down'):'';
  $('research-asof').textContent=x?(x.source||(cryptoAsset(k)?'Coinbase':'Market feed'))+' · '+time(x.time)+' · '+quoteLabel(k,x):'Price unavailable. Retrying automatically.';
}
function renderMarket(){
  const tab=activeAssetTab||'market',category=tab==='market'?$('asset-category').value:'All';
  const list=matchingAssets($('asset-search').value,category,tab);
  rows('quotes',list.map(k=>[k,money(q[k]?.price),pct(q[k]?.change)]));
  $('asset-count').textContent=list.length+' of '+matchingAssets('','All',tab).length+' investments';
  const moves=K.filter(k=>assetTab(k)===tab&&num(q[k]?.change)).sort((a,b)=>q[b].change-q[a].change);
  $('highlights').textContent=moves.length?'Largest observed rise: '+moves[0]+' '+pct(q[moves[0]].change)+' · Largest observed decline: '+moves.at(-1)+' '+pct(q[moves.at(-1)].change):'No market moves available.';
  if(!list.length){let tr=document.createElement('tr'),td=document.createElement('td');td.colSpan=3;td.className='empty-row';td.textContent='No matching investments.';tr.append(td);$('quotes').append(tr)}
}
function render(){let v=value(),profit=s?v-s.initial:NaN;$('value').textContent=money(v);$('profit').textContent=s?money(profit)+' ('+pct(profit/s.initial*100)+')':'—';$('profit').className=profit>=0?'up':'down';$('cash').textContent=money(s?.cash);$('elapsed').textContent=s?Math.min(30,Math.max(0,Math.floor(((s.ended||Date.now())-s.start)/DAY)))+' / 30':'—';let h=s?.history||[],b=h.at(-1)?.bench;$('bench').textContent=s&&num(b)?pct((b/s.initial-1)*100):'—';let peak=0,dd=0;for(let x of h){peak=Math.max(peak,x.value);if(peak>0)dd=Math.min(dd,x.value/peak-1)}$('drawdown').textContent=s?pct(dd*100):'—';$('session').textContent=s?(s.ended?'Practice finished':'Ends '+new Date(s.start+30*DAY).toLocaleDateString()):'Not started';$('start').disabled=!!s&&!s.ended;$('start').textContent=s?.ended?'Start new practice':'Start 30-day practice';renderHoldings();renderPortfolioChart();renderStockBot();renderMarket();renderResearchQuote();rows('trades',(s?.trades||[]).slice(-100).reverse().map(t=>[new Date(t.time).toLocaleDateString(),t.side==='buy'?'Buy':'Sell',t.symbol,money(t.qty*t.fill)]));updateLayout()}
function link(){let k=$('historySymbol').value;const period=$('period');for(const option of period.querySelectorAll('[data-stock-only]'))option.disabled=option.hidden=cryptoAsset(k);if(cryptoAsset(k)&&+period.value>180)period.value='180';$('research-description').textContent=DESCRIPTIONS[k]||'';$('historyLink').href='https://finance.yahoo.com/quote/'+(cryptoAsset(k)?k+'-USD':k)+'/history/';renderResearchQuote()}
let refreshChartMarkers=()=>{};
function renderHistoryMoves(observed, moves, kind){
  const area=$('history-moves'), list=$('history-move-list'), note=$('history-move-note'), svg=$('historyChart'), toggle=$('history-move-toggle'), sourceOnly=$('history-move-evidence');
  list.replaceChildren();note.replaceChildren();area.hidden=!observed.length;refreshChartMarkers=()=>{};
  toggle.hidden=true;toggle.onclick=null;sourceOnly.hidden=true;sourceOnly.onclick=null;sourceOnly.setAttribute('aria-pressed','false');
  if(!observed.length)return;
  const required=window.StockHistoryEvents.threshold(kind);
  const sourced=moves.filter(move=>move.event);
  $('history-move-summary').textContent=moves.length
    ? sourced.length+' of '+moves.length+' large moves have sources'
    : 'No daily moves of '+required+'% or more in this period.';
  note.hidden=!moves.length;
  if(!moves.length)return;
  const prices=observed.map(o=>o.value);
  const dateLabel=window.StockHistoryEvents.formatDay;
  const nodes=new Map(),markers=new Map();
  let activeIndex=-1, expanded=false, onlySources=false;
  function showDates(){
    const available=onlySources?sourced:moves;
    const featured=window.StockHistoryEvents.featuredMoves(available,activeIndex,observed[0].date,observed.at(-1).date);
    const visible=new Set((expanded?available:featured).map(m=>m.index));
    for(const [index,el] of nodes)el.hidden=!visible.has(index);
    for(const [index,el] of markers)el.toggleAttribute('hidden',!visible.has(index));
    toggle.hidden=available.length<=featured.length;
    toggle.setAttribute('aria-expanded',String(expanded));
    toggle.textContent=expanded?'Show fewer dates':'Show all '+available.length+' dates';
  }
  toggle.onclick=()=>{expanded=!expanded;showDates();};
  sourceOnly.hidden=!sourced.length||sourced.length===moves.length;
  sourceOnly.onclick=()=>{
    onlySources=!onlySources;expanded=false;
    sourceOnly.setAttribute('aria-pressed',String(onlySources));
    if(onlySources&&!sourced.some(move=>move.index===activeIndex))show(sourced.at(-1));
    else showDates();
  };
  function show(move){
    if(onlySources&&!move.event){onlySources=false;sourceOnly.setAttribute('aria-pressed','false');}

    activeIndex=move.index;
    showDates();
    for(const [index,el] of nodes)el.setAttribute('aria-pressed',String(index===move.index));
    for(const [index,el] of markers)el.classList.toggle('selected',index===move.index);
    note.replaceChildren();
    const title=document.createElement('strong');
    title.textContent=dateLabel(move.date)+' · '+pct(move.percent);
    const context=document.createElement('div');
    context.textContent=move.event?.title||'No verified cause for this move.';
    note.append(title,context);
    if(move.event?.source){
      const link=document.createElement('a');
      link.href=move.event.source;link.target='_blank';link.rel='noopener noreferrer';
      link.textContent=move.event.label||'Read the source';
      note.append(link);
      if(move.event.context&&move.event.context!==move.event.source){
        const coverage=document.createElement('a');
        coverage.href=move.event.context;coverage.target='_blank';coverage.rel='noopener noreferrer';
        coverage.textContent='Market reaction';note.append(document.createTextNode(' · '),coverage);
      }
    }
  }
  const svgNS='http://www.w3.org/2000/svg';
  for(const move of moves){
    const button=document.createElement('button');button.type='button';
    const dayText=document.createElement('span'), magnitude=document.createElement('strong');
    dayText.textContent=dateLabel(move.date);
    magnitude.textContent=pct(move.percent);magnitude.className=move.percent>0?'up':'down';
    button.append(dayText,magnitude);
    if(move.event){const badge=document.createElement('span');badge.className='source-badge';badge.textContent='Source';badge.setAttribute('aria-hidden','true');button.dataset.sourced='true';button.append(badge);}

    button.setAttribute('aria-label',dateLabel(move.date)+' '+pct(move.percent)+(move.event?' · '+move.event.title:' · no verified cause'));
    button.addEventListener('click',()=>show(move));
    list.append(button);nodes.set(move.index,button);
  }
  refreshChartMarkers=()=>{
    for(const el of markers.values())el.remove();
    markers.clear();
    const plot=plotGeometry(svg,prices);
    const compact=window.matchMedia('(max-width: 760px)').matches;
    for(const move of moves){
      const button=nodes.get(move.index);
        const marker=document.createElementNS(svgNS,'g');marker.setAttribute('class','history-marker');
    marker.setAttribute('aria-hidden','true');
    marker.toggleAttribute('hidden',button.hidden);
    const title=document.createElementNS(svgNS,'title');
    title.textContent=button.getAttribute('aria-label');
    const dot=document.createElementNS(svgNS,'circle');
    dot.setAttribute('cx',String(plot.x(move.index,observed.length)));
    dot.setAttribute('cy',String(plot.y(prices[move.index])));
    dot.setAttribute('r',compact?'5':'6.5');dot.setAttribute('fill',move.percent>0?'var(--up)':'var(--down)');
    const hit=dot.cloneNode();
    hit.setAttribute('class','marker-hit');hit.setAttribute('r',compact?'15':'12');
    marker.append(title,hit,dot);marker.addEventListener('click',()=>show(move));svg.append(marker);
    marker.classList.toggle('selected',move.index===activeIndex);
    markers.set(move.index,marker);
    }
  };
  refreshChartMarkers();
  show(moves.findLast(m=>m.event)||moves.at(-1));
}

const archiveHeld=new Map();
async function longHistory(symbol){
  if(!archiveHeld.has(symbol)){
    const base=location.protocol==='file:'?'https://unborne-fetus.github.io/Stock-Market-Practice/history/':'./history/';
    const request=get(base+encodeURIComponent(symbol)+'.json').then(d=>{
      if(d?.version!==1||d.symbol!==symbol||d.source!=='Yahoo Finance'||!Array.isArray(d.history)||!d.history.length||d.history.length>1400)throw Error('Archive unavailable');
      return d.history;
    }).catch(e=>{archiveHeld.delete(symbol);throw e;});
    archiveHeld.set(symbol,request);
  }
  return archiveHeld.get(symbol);
}
function historySince(now,range){
  if(range<365)return now-range*DAY;
  const start=new Date(now);start.setUTCFullYear(start.getUTCFullYear()-Math.round(range/365));return start.getTime();
}
let historyRequest=0;
async function history(){
  const requestId=++historyRequest,k=$('historySymbol').value,n=+$('period').value;
  $('historyStatus').textContent='Loading price history…';
  chart('historyChart',[]);rows('historyRows',[]);renderHistoryMoves([],[]);$('forecast').textContent='Loading observations…';
  try{
    const now=Date.now(),since=historySince(now,n);
    let points,shortFallback=false;
    if(cryptoAsset(k)){
      const z=await get('https://api.exchange.coinbase.com/products/'+k+'-USD/candles?granularity=86400&start='+encodeURIComponent(new Date(Date.now()-n*DAY).toISOString())+'&end='+encodeURIComponent(new Date().toISOString()));
      points=z.map(x=>[x[0]*1000,x[4]]);
    }else{
      if(n>180){
        const [archive,recent]=await Promise.allSettled([longHistory(k),marketFeed()]);
        const short=recent.status==='fulfilled'?recent.value.history?.[k]:null;
        shortFallback=archive.status!=='fulfilled';
        points=[...(shortFallback?[]:archive.value),...(Array.isArray(short)?short:[])];
      }else{
        const d=await marketFeed();points=d.history?.[k];
      }
      if(!Array.isArray(points)||!points.length)throw Error('No stock history available yet.');
    }
    points=points.filter(x=>Array.isArray(x)&&num(x[0])&&x[0]>=since&&x[0]<=now+60000&&num(x[1])&&x[1]>0).sort((a,b)=>a[0]-b[0]);
    if(!points.length)throw Error('No price history for this period.');
    if(requestId!==historyRequest)return;
    const kind=CATEGORIES[k], audit=window.StockHistoryEvents;
    const observed=audit.observations(points,kind);
    chart('historyChart',[observed.map(x=>x.value)]);
    rows('historyRows',observed.slice().reverse().map(x=>[audit.formatDay(x.date),money(x.value)]));
    $('historyStatus').textContent=k+' · '+observed.length+' daily observations · '+audit.formatDay(observed[0].date)+' – '+audit.formatDay(observed.at(-1).date)+(shortFallback?' · Showing recent data; longer history is unavailable for now.':'');
    renderHistoryMoves(observed,audit.largeMoves(observed,k,kind),kind);
    const p=observed.slice(-31).map(x=>[x.time,x.value]);
    if(p.length>=10){
      const r=p.slice(1).map((x,i)=>Math.log(x[1]/p[i][1])),mean=r.reduce((a,b)=>a+b,0)/r.length,sd=Math.sqrt(r.reduce((a,b)=>a+(b-mean)**2,0)/(r.length-1)),days=cryptoAsset(k)?30:21,last=p.at(-1)[1];
      $('forecast').textContent='Illustrative 30-calendar-day historical model: midpoint '+money(last*Math.exp(mean*days))+'; variability band '+money(last*Math.exp(mean*days-1.96*sd*Math.sqrt(days)))+' – '+money(last*Math.exp(mean*days+1.96*sd*Math.sqrt(days)))+'. Not a reliable prediction or calibrated probability; past behavior may not continue.';
    }else $('forecast').textContent='Insufficient observations.';
  }catch(e){
    if(requestId!==historyRequest)return;
    $('historyStatus').textContent=cryptoAsset(k)?'Price history temporarily unavailable. Try again later.':(/^No (stock history|price history)/.test(e.message)?e.message:'Stock history temporarily unavailable. Try again later.');
    $('forecast').textContent='No prediction without data.';chart('historyChart',[]);rows('historyRows',[]);renderHistoryMoves([],[]);
  }
}

function resetPractice(){
  if(!s||!window.confirm('Reset this practice? This clears your balance, holdings, and trade history. You’ll stay in your class.'))return false;
  s=null;
  save();
  render();
  status('Practice reset. Choose a starting balance to begin again.');
  $('capital').focus();
  return true;
}
function init(){initLayout();initHoldingPerformance();initStockBot();for(let id of ['asset-search','asset-category'])$(id).addEventListener('input',renderMarket);for(let id of ['symbol'])for(let k of K){let o=document.createElement('option');o.value=k;o.textContent=k+' — '+A[k][0];$(id).append(o)}$('theme').onclick=()=>{theme=theme==='dark'?'light':'dark';document.documentElement.classList.toggle('dark',theme==='dark');$('theme').textContent=theme==='dark'?'Light mode':'Dark mode';save();renderResearchQuote()};$('refresh').onclick=refresh;$('reset-practice').onclick=resetPractice;$('start').onclick=()=>{let n=+$('capital').value;if((s&&!s.ended)||!num(n)||n<1||n>1e8)return status('Enter a starting amount of at least $1.');if(s?.ended&&!confirm('Start a new practice? This replaces the finished session.'))return;s={initial:n,cash:n,start:Date.now(),config:cfg(),holdings:{},last:{},trades:[],history:[{time:Date.now(),value:n,bench:null}]};save();render();refresh()};const place=side=>{try{order($('symbol').value,side,+$('dollars').value,'Manual');sample(true);save();render();status('Practice '+side+' completed.')}catch(e){status(e.message)}};$('trade').onclick=()=>place('buy');$('sell-trade').onclick=()=>place('sell');$('historySymbol').onchange=()=>{link();$('forecast').textContent='Load history to calculate a model.';history()};$('period').onchange=history;$('history').onclick=history;link();render();setInterval(refresh,300000)}
async function boot(){init();try{let raw=window.desktop?.load?await window.desktop.load():localStorage.getItem(STORE);if(raw)load(JSON.parse(raw))}catch(e){status('Save could not be loaded: '+e.message)}await refresh();history()}

function syncTabs(focus=false){
  let name=location.hash.startsWith('#page-')?location.hash.slice(6):'trade';
  if(name==='congress'){name='market';$('congress-details').open=true}
  if(!MAIN_TABS.includes(name)){name='trade';location.hash='page-trade'}
  for(const tab of document.querySelectorAll('[data-tab]')){
    const chosen=tab.dataset.tab===name;tab.setAttribute('aria-selected',String(chosen));tab.tabIndex=chosen?0:-1;
    if(chosen&&focus)tab.focus();
  }
  const bucket=Object.hasOwn(ASSET_TABS,name)?name:activeAssetTab||'market';
  if(syncAssetTab(bucket)&&$('historySymbol').onchange)$('historySymbol').dispatchEvent(new Event('change'));
  else renderResearchQuote();
}
function selectTab(name,focus=false){
  if(!MAIN_TABS.includes(name))return;
  location.hash='page-'+name;syncTabs(focus);
}
function researchAsset(k){
  if(!K.includes(k))return;
  const tab=assetTab(k);assetTabSelections[tab]=k;
  selectTab(tab);
  const symbol=$('historySymbol');
  if(symbol.value!==k){symbol.value=k;symbol.dispatchEvent(new Event('change'))}
  if(window.matchMedia('(max-width: 760px)').matches)$('stock-research').scrollIntoView?.({block:'start'});
}
function initLayout(){window.addEventListener('hashchange',()=>syncTabs());
window.addEventListener('storage',e=>{if(e.key!==STORE||!s||!e.newValue)return;try{const next=validate(JSON.parse(e.newValue)),prior=e.oldValue&&JSON.parse(e.oldValue);if(next.state===null&&prior?.state){s=null;render()}}catch{}});
syncTabs();$('browse-stocks').addEventListener('click',()=>{const input=$('asset-search');$('stock-picker').scrollIntoView?.({block:'start'});input.focus({preventScroll:true});});
if(typeof ResizeObserver!=='undefined'){
  const chartObserver=new ResizeObserver(entries=>{
    for(const {target} of entries)if(target.clientWidth>0&&chartTraces.has(target.id)){
      chart(target.id,chartTraces.get(target.id));if(target.id==='historyChart')refreshChartMarkers();
    }
  });
  chartObserver.observe($('chart'));chartObserver.observe($('historyChart'));
}
$('open-congress').addEventListener('click',()=>{const panel=$('congress-details'),filter=$('congress-selected-stock');panel.open=true;if(!filter.hidden&&filter.getAttribute('aria-pressed')!=='true')filter.click();$('congress-summary').focus();panel.scrollIntoView?.({block:'nearest'});});let tabs=[...document.querySelectorAll('[data-tab]')];for(let [i,tab] of tabs.entries()){tab.addEventListener('keydown',e=>{let idx=e.key==='ArrowRight'?(i+1)%tabs.length:e.key==='ArrowLeft'?(i+tabs.length-1)%tabs.length:e.key==='Home'?0:e.key==='End'?tabs.length-1:-1;if(idx<0)return;e.preventDefault();selectTab(tabs[idx].dataset.tab,true)})}for(let b of document.querySelectorAll('[data-open]'))b.addEventListener('click',()=>selectTab(b.dataset.open,true));$('use-asset').addEventListener('click',()=>{$('symbol').value=$('historySymbol').value;updateLayout();selectTab('trade',true);$('symbol').focus()});for(let id of ['symbol','dollars'])$(id).addEventListener('input',()=>updateLayout());}
function orderOptions(k,amount){
  const ready=active()&&eligible(k)&&num(amount)&&amount>=.01;
  return {buy:Boolean(ready&&s.cash>0),sell:Boolean(ready&&s.holdings[k]>0)};
}
function updateLayout(){
  const k=$('symbol').value,x=q[k],fresh=eligible(k);
  $('reset-practice').hidden=!s;
  $('capital').disabled=!!s&&!s.ended;$('experiment-panel').hidden=!!s&&!s.ended;$('experiment-hint').textContent='Choose your starting money.';
  const options=orderOptions(k,+$('dollars').value);
  $('trade').disabled=!options.buy;$('sell-trade').disabled=!options.sell;
  const quantity=s?.holdings[k]||0;
  $('order-balance').textContent=active()?(quantity>0?'You own '+quantity.toLocaleString('en-US',{maximumSignificantDigits:6})+' '+k+'.':'You don’t own any '+k+' to sell.'):'';

  $('order-description').textContent=DESCRIPTIONS[k]||'';
  const quoteText=x?k+' · '+money(x.price)+' · '+quoteLabel(k,x)+' · '+(x.source||(cryptoAsset(k)?'Coinbase':'Market feed'))+' · '+time(x.time):'Price unavailable. Retrying automatically.';
  $('order-quote').textContent=quoteText+(!s?' · Start practicing to place an order.':!active()?' · Your practice has finished.':!fresh?' · Trading unavailable until a recent price arrives.':'');
  const now=Date.now();
  $('connection-summary').textContent=K.filter(symbol=>eligible(symbol,now)).length+'/'+K.length+' prices ready for practice.';
}

boot();
