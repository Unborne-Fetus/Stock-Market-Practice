'use strict';
// This document is loaded only in a sandbox without same-origin access.
// Use the vendor's official full quote-and-chart embed; do not read or relay its prices.
const params=new URLSearchParams(location.search);
const symbol=params.get('symbol')||'';
if(/^[A-Z][A-Z0-9]{0,5}(?:\.[A-Z0-9]{1,3})?$/.test(symbol)){
  const fund=params.get('kind')==='etf';
  const card=document.createElement('div');
  card.className='ql-stockcard';
  card.dataset.symbol=symbol;
  card.dataset.size='full';
  card.dataset.range='1m';
  card.dataset.theme=params.get('theme')==='dark'?'dark':'light';
  const quote=document.createElement('a');
  quote.href='https://www.quotelinks.com/'+(fund?'etfs/':'stocks/')+symbol.toLowerCase()+'.html';
  quote.textContent=symbol+(fund?' ETF quote':' stock quote');
  const credit=document.createElement('a');
  credit.href='https://www.quotelinks.com/';
  credit.textContent='Quotelinks';
  for(const link of [quote,credit]){
    link.target='_blank';
    link.rel='noopener noreferrer';
  }
  card.append(quote,' by ',credit);
  document.getElementById('mount').append(card);
  const script=document.createElement('script');
  script.src='https://www.quotelinks.com/widgets/stockcard.js';
  script.async=true;
  document.head.append(script);
}
