'use strict';
const fs=require('node:fs/promises');
const DAY=86400000,MAX_AGE=7*DAY;
const FEEDS=[
  {url:'https://finance.yahoo.com/rss/headline?s=AAPL,MSFT,NVDA,GOOGL,AMZN,TSLA,SPY,QQQ',host:'finance.yahoo.com',source:'Yahoo Finance'},
  {url:'https://feeds.content.dowjones.io/public/rss/RSSMarketsMain',host:'www.wsj.com',source:'The Wall Street Journal'}
];
const validTime=(stamp,now)=>Number.isFinite(stamp)&&stamp>0&&stamp<=now+60000&&now-stamp<=MAX_AGE;
function plainText(value){
  const entities={amp:'&',lt:'<',gt:'>',quot:'"',apos:"'",nbsp:' '};
  return String(value||'').replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g,'$1').replace(/<[^>]*>/g,' ')
    .replace(/&(#x[0-9a-f]+|#\d+|amp|lt|gt|quot|apos|nbsp);/gi,(all,key)=>{
      if(key[0]!=='#')return entities[key.toLowerCase()]||all;
      const n=parseInt(key.slice(key[1]?.toLowerCase()==='x'?2:1),key[1]?.toLowerCase()==='x'?16:10);
      return n>0&&n<=0x10ffff&&!(n>=0xd800&&n<=0xdfff)?String.fromCodePoint(n):'';
    }).replace(/<[^>]*>/g,' ').replace(/[\u0000-\u001f\u007f]/g,' ').replace(/\s+/g,' ').trim();
}
function articleUrl(value){
  try{
    const url=new URL(value);
    if(url.protocol!=='https:'||url.username||url.password||/\/(?:video|videos|podcast|press-release|sponsored)\//i.test(url.pathname))return null;
    for(const key of [...url.searchParams.keys()])if(/^(?:utm_|\.tsrc$|mod$)/i.test(key))url.searchParams.delete(key);
    url.hash='';return url.href;
  }catch{return null}
}
function simplifyHeadline(headline){
  let text=plainText(headline);
  // Explain terminology without inventing context, predictions, or causes.
  // Quoted phrases remain verbatim; the original headline is also retained.
  const replacements=[
    [/\b(?:the )?Fed\b/gi,'the U.S. central bank'],
    [/\b10-Q\b/gi,'quarterly financial report'],[/\b10-K\b/gi,'annual financial report'],
    [/\bEPS\b/g,'profit per share'],[/\bIPO\b/g,'first public stock sale'],
    [/\bCEO\b/g,'chief executive'],[/\bSEC\b/g,'U.S. stock market regulator'],
    [/\bAI\b/g,'artificial intelligence'],[/\bequities\b/gi,'stocks'],
    [/\bretention bonuses to\b/gi,'bonuses to keep'],[/\bretention bonuses\b/gi,'bonuses for staying at the company'],
    [/\bexecutives\b/gi,'top managers'],[/\benterprise apps\b/gi,'business software'],[/\bworkflows\b/gi,'work processes'],
    [/\bunveiled\b/gi,'introduced'],[/\bunveils\b/gi,'introduces'],[/\btelecom\b/gi,'phone and internet companies'],
    [/\broundup\b/gi,'update'],[/\bmarket talk\b/gi,'market news'],
    [/\bhawkish message\b/gi,'message favoring higher interest rates'],[/\bdovish message\b/gi,'message favoring lower interest rates'],
    [/\bhawkish\b/gi,'hawkish (favoring higher interest rates)'],[/\bdovish\b/gi,'dovish (favoring lower interest rates)'],
    [/\bsends stocks on (?:a )?roller[- ]coaster ride\b/gi,'makes stock prices swing sharply'],
    [/\bTreasury yields\b/gi,'U.S. government bond interest rates'],[/\bbond yields\b/gi,'bond interest rates'],
    [/\brate hikes?\b/gi,'interest rate increase'],[/\bhikes rates\b/gi,'raises interest rates'],
    [/\bcuts rates\b/gi,'lowers interest rates'],[/\brate cuts?\b/gi,'interest rate cut'],
    [/\bearnings per share\b/gi,'profit per share'],[/\bearnings\b/gi,'profits'],
    [/\bguidance\b/gi,'forecast'],[/\byear-over-year\b/gi,'compared with a year earlier'],
    [/\bYoY\b/g,'compared with a year earlier'],[/\bbullish\b/gi,'optimistic'],[/\bbearish\b/gi,'pessimistic'],
    [/\bQ1\b/g,'first quarter'],[/\bQ2\b/g,'second quarter'],[/\bQ3\b/g,'third quarter'],[/\bQ4\b/g,'fourth quarter']
  ];
  text=text.split(/("[^"\n]*"|“[^”\n]*”|‘[^’\n]*’|(?<!\w)'[^'\n]+'(?!\w))/g).map((part,i)=>{
    if(i%2)return part;
    part=part.replace(/\b(\d+(?:\.\d+)?)\s*[- ]?(?:bps|basis[- ]points?)\b/gi,(_,n)=>String(Number(n)/100)+' percentage '+(Number(n)===100?'point':'points'));
    for(const [pattern,replacement] of replacements)part=part.replace(pattern,replacement);
    part=part.replace(/\b(?:And|Are|As|At|Before|But|By|Cuts|Falls|For|From|Gives|Has|Have|In|Into|Is|Its|New|Of|On|Or|Other|Over|Pay|Reports|Says|Shows|The|Their|To|Under|With|Without|Will)\b/g,word=>word.toLowerCase());
    return part;
  }).join('');
  return text.charAt(0).toUpperCase()+text.slice(1);
}
function parseRss(xml,feed,now=Date.now()){
  if(typeof xml!=='string'||xml.length>2*1024*1024||!/<rss\b/i.test(xml))throw Error('Invalid RSS feed');
  const items=[];
  for(const match of xml.matchAll(/<item\b[^>]*>([\s\S]*?)<\/item>/gi)){
    const field=tag=>plainText(match[1].match(new RegExp('<'+tag+'(?:\\s[^>]*)?>([\\s\\S]*?)<\\/'+tag+'>','i'))?.[1]);
    const headline=field('title'),url=articleUrl(field('link')),publishedAt=Date.parse(field('pubDate'));
    if(!headline||headline.length>400||!url||!validTime(publishedAt,now)||/\b(?:sponsored|advertisement|subscribe now)\b/i.test(headline))continue;
    const host=new URL(url).hostname;
    const source=host===feed.host||host.endsWith('.'+feed.host)?feed.source:host.replace(/^www\./,'');
    items.push({headline,brief:simplifyHeadline(headline),url,source,publishedAt});
  }
  return items;
}
function recentItems(items,now){
  const seen=new Set();
  return items.filter(x=>x&&typeof x.headline==='string'&&x.headline.trim()&&typeof x.source==='string'&&x.source.trim()&&articleUrl(x.url)&&validTime(x.publishedAt,now))
    .sort((a,b)=>b.publishedAt-a.publishedAt).filter(x=>{
      const key=articleUrl(x.url);if(seen.has(key))return false;seen.add(key);return true;
    }).slice(0,32).map(x=>({headline:plainText(x.headline),brief:simplifyHeadline(x.headline),url:articleUrl(x.url),source:plainText(x.source),publishedAt:x.publishedAt}));
}
async function collectNews(previous={},request=fetch,now=Date.now()){
  const results=await Promise.allSettled(FEEDS.map(async feed=>{
    const response=await request(feed.url,{headers:{'User-Agent':'StockMarketPractice/1.0 (educational news reader)','Accept':'application/rss+xml, application/xml, text/xml'},signal:AbortSignal.timeout(20000)});
    if(!response.ok)throw Error('News feed HTTP '+response.status);
    return parseRss(await response.text(),feed,now);
  }));
  const incoming=results.flatMap(x=>x.status==='fulfilled'?x.value:[]);
  const articles=recentItems([...incoming,...(Array.isArray(previous.articles)?previous.articles:[])],now);
  if(!incoming.length){
    if(!articles.length)throw Error('No recent news available; previous file retained.');
    return {data:{version:1,generatedAt:previous.generatedAt||null,articles},updated:0};
  }
  return {data:{version:1,generatedAt:now,articles},updated:incoming.length};
}
async function main(){
  const out=process.argv[2]||'news.json';let previous={};
  if(process.argv[3])try{previous=JSON.parse(await fs.readFile(process.argv[3],'utf8'))}catch{}
  const {data,updated}=await collectNews(previous);
  await fs.writeFile(out,JSON.stringify(data));
  console.log('Collected '+updated+' news items; published '+data.articles.length+' recent article links.');
}
module.exports={FEEDS,plainText,articleUrl,simplifyHeadline,parseRss,collectNews};
if(require.main===module)main().catch(e=>{console.error(e.message);process.exitCode=1});
