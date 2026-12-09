const {test}=require('node:test'),assert=require('node:assert/strict');
const {FEEDS,plainText,simplifyHeadline,parseRss,collectNews}=require('../scripts/news-data.cjs');
const {validArticles}=require('../news-ticker.js');
const NOW=Date.UTC(2026,11,9,23),DAY=86400000;
const story={headline:'Fed hikes rates as stocks fall',url:'https://finance.yahoo.com/news/rates-and-stocks.html',source:'Yahoo Finance',publishedAt:NOW-3600000};
function rss(items){
  return '<rss version="2.0"><channel>'+items.map(x=>'<item><title><![CDATA['+x.headline+']]></title><link>'+x.url.replaceAll('&','&amp;')+'</link><pubDate>'+new Date(x.publishedAt).toUTCString()+'</pubDate></item>').join('')+'</channel></rss>';
}
test('student bulletins explain finance jargon while keeping numbers and uncertainty',()=>{
  const brief=simplifyHeadline('Fed hikes rates by 25 basis points; AI stocks may fall 5% before Q4 profits and a 10-Q');
  assert.equal(brief,'The U.S. central bank raises interest rates by 0.25 percentage points; artificial intelligence stocks may fall 5% before fourth quarter profits and a quarterly financial report');
  assert.equal(simplifyHeadline('Company reportedly could cut its EPS forecast'),'Company reportedly could cut its profit per share forecast');
  assert.equal(simplifyHeadline('CEO says “Fed may cut rates”'),'Chief executive says “Fed may cut rates”');
  assert.equal(simplifyHeadline('Company gives retention bonuses to executives'),'Company gives bonuses to keep top managers');
  assert.equal(simplifyHeadline('Company unveiled AI workflows across enterprise apps'),'Company introduced artificial intelligence work processes across business software');
  assert.equal(simplifyHeadline('Fed’s Hawkish Message Sends Stocks on Roller-Coaster Ride'),'The U.S. central bank’s message favoring higher interest rates makes stock prices swing sharply');
  assert.equal(simplifyHeadline('Treasury yields fall as bond yields slip'),'U.S. government bond interest rates fall as bond interest rates slip');
});
test('RSS bulletins retain the original headline, real article, publisher and publication time',()=>{
  const items=parseRss(rss([story]),FEEDS[0],NOW);
  assert.equal(items.length,1);assert.equal(items[0].headline,story.headline);
  assert.equal(items[0].brief,'The U.S. central bank raises interest rates as stocks fall');
  assert.equal(items[0].url,story.url);assert.equal(items[0].source,'Yahoo Finance');assert.equal(items[0].publishedAt,story.publishedAt);
  assert.equal(plainText('<![CDATA[A &amp; B&#39;s stocks]]>'),"A & B's stocks");
});
test('RSS rejects missing, old, future and non-article links without inventing substitutes',()=>{
  const items=[{...story,url:'javascript:alert(1)'},{...story,url:'https://finance.yahoo.com/video/market-update.html'},
    {...story,url:'https://finance.yahoo.com/news/old.html',publishedAt:NOW-8*DAY},
    {...story,url:'https://finance.yahoo.com/news/future.html',publishedAt:NOW+120000},
    {...story,headline:''}];
  assert.deepEqual(parseRss(rss(items),FEEDS[0],NOW),[]);
  assert.throws(()=>parseRss('<html>Provider unavailable</html>',FEEDS[0],NOW),/Invalid RSS/);
});
test('collection deduplicates real articles and removes RSS tracking parameters',async()=>{
  const request=async()=>({ok:true,text:async()=>rss([{...story,url:story.url+'?utm_source=rss&.tsrc=rss'}])});
  const {data}=await collectNews({},request,NOW);
  assert.equal(data.articles.length,1);assert.equal(data.articles[0].url,story.url);
  assert.equal(data.articles[0].publishedAt,story.publishedAt);assert.equal(data.generatedAt,NOW);
});
test('a news outage retains recent genuine reports with their original dates',async()=>{
  const previous={version:1,generatedAt:NOW-DAY,articles:[story]};
  const request=async()=>({ok:false,status:503});
  const {data,updated}=await collectNews(previous,request,NOW);
  assert.equal(updated,0);assert.equal(data.generatedAt,previous.generatedAt);assert.equal(data.articles[0].publishedAt,story.publishedAt);
  await assert.rejects(collectNews({articles:[{...story,publishedAt:NOW-8*DAY}]},request,NOW),/No recent news/);
});
test('the browser discards expired, unsafe and malformed news and removes duplicates',()=>{
  const articles=validArticles({version:1,articles:[story,story,{...story,url:'javascript:alert(1)'},{...story,url:story.url+'?old',publishedAt:NOW-8*DAY},{...story,url:story.url+'?future',publishedAt:NOW+120000},{...story,url:story.url+'?empty',headline:''}]},NOW);
  assert.equal(articles.length,1);assert.equal(articles[0].url,story.url);
  assert.deepEqual(validArticles({version:1,articles:null},NOW),[]);
});
