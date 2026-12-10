(function(){
  'use strict';
  const FEED='https://raw.githubusercontent.com/Unborne-Fetus/Stock-Market-Practice/market-data/news.json';
  const CACHE='smp-news-v1',MAX_AGE=7*86400000;
  function validArticles(data,now=Date.now()){
    if(data?.version!==1||!Array.isArray(data.articles))return [];
    const seen=new Set();
    return data.articles.slice(0,100).filter(x=>{
      if(!x||typeof x.headline!=='string'||!x.headline.trim()||x.headline.length>400||typeof x.source!=='string'||!x.source.trim()||x.source.length>100||!Number.isFinite(x.publishedAt)||x.publishedAt<=0||x.publishedAt>now+60000||now-x.publishedAt>MAX_AGE)return false;
      try{const u=new URL(x.url);if(u.protocol!=='https:'||u.username||u.password||seen.has(u.href))return false;seen.add(u.href);return true}catch{return false}
    }).slice(0,32).map(x=>({...x,brief:typeof x.brief==='string'&&x.brief.trim()&&x.brief.length<=600?x.brief:x.headline}));
  }
  function initTicker(root){
    const link=root.querySelector('#news-link'),placeholder=root.querySelector('#news-placeholder'),source=root.querySelector('#news-source'),pause=root.querySelector('#news-pause');
    let articles=[],index=0,paused=window.matchMedia('(prefers-reduced-motion: reduce)').matches,hovered=false,focused=false,inFlight=null;
    function render(){
      const article=articles[index];
      link.hidden=!article;placeholder.hidden=!!article;source.hidden=!article;pause.hidden=articles.length<2;
      pause.textContent=paused?'Play':'Pause';pause.setAttribute('aria-label',paused?'Resume news':'Pause news');pause.setAttribute('aria-pressed',String(paused));
      if(!article){link.removeAttribute('href');placeholder.textContent='Stock news is temporarily unavailable.';root.dataset.state='unavailable';return}
      link.textContent=article.brief;link.href=article.url;
      link.title='Original headline: '+article.headline;
      link.setAttribute('aria-label',article.brief+'. Read the article from '+article.source+' (opens in a new tab).');
      source.textContent=article.source+' · '+new Date(article.publishedAt).toLocaleString(undefined,{month:'short',day:'numeric',hour:'numeric',minute:'2-digit'});
    }
    function apply(next,state){
      const current=articles[index];
      if(current&&(paused||hovered||focused)&&!next.some(x=>x.url===current.url)&&validArticles({version:1,articles:[current]}).length)next=[current,...next].slice(0,32);
      articles=next;index=Math.max(0,articles.findIndex(x=>x.url===current?.url));render();
      if(articles.length)root.dataset.state=state;
    }
    async function refresh(){
      if(inFlight)return inFlight;
      inFlight=(async()=>{
        try{
          const response=await fetch(FEED+'?t='+Math.floor(Date.now()/300000),{cache:'no-store',signal:AbortSignal.timeout(12000)});
          if(!response.ok)throw Error('News feed unavailable');
          const next=validArticles(await response.json());
          if(!next.length)throw Error('No recent articles');
          apply(next,'ready');
          try{localStorage.setItem(CACHE,JSON.stringify({version:1,articles:next}))}catch{}
        }catch{apply(validArticles({version:1,articles}),'cached')}
      })().finally(()=>{inFlight=null});
      return inFlight;
    }
    pause.addEventListener('click',()=>{paused=!paused;render()});
    root.addEventListener('mouseenter',()=>{hovered=true});root.addEventListener('mouseleave',()=>{hovered=false});
    root.addEventListener('focusin',event=>{focused=event.target===link});root.addEventListener('focusout',event=>{focused=event.relatedTarget===link});
    setInterval(()=>{
      if(paused||hovered||focused||document.hidden||articles.length<2)return;
      articles=validArticles({version:1,articles});if(!articles.length){index=0;render();return}
      index=(index+1)%articles.length;render();
    },14000);
    setInterval(()=>{if(!document.hidden)refresh()},300000);
    document.addEventListener('visibilitychange',()=>{if(!document.hidden)refresh()});
    try{const next=validArticles(JSON.parse(localStorage.getItem(CACHE)));if(next.length)apply(next,'cached')}catch{}
    refresh();
  }
  if(typeof module!=='undefined')module.exports={validArticles};
  if(typeof window!=='undefined')window.StockNews={validArticles};
  if(typeof document!=='undefined'){
    const root=document.getElementById('news-ticker');if(root)initTicker(root);
  }
})();
