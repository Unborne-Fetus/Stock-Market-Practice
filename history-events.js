'use strict';

(function (root) {
  const records = [
    // Each date is the regular trading session that reacted, not necessarily the announcement date.
    {"date":"2026-07-30","symbols":["MSFT"],"direction":1,"title":"Microsoft’s stronger cloud outlook eased worries about AI spending.","source":"https://www.microsoft.com/en-us/investor/events/fy-2026/earnings-fy-2026-q4","label":"Microsoft earnings","context":"https://www.reuters.com/business/nasdaq-100-leads-us-futures-higher-amazon-surge-offsets-apple-decline-2026-07-31/"},
    {"date":"2026-07-30","symbols":["META"],"direction":-1,"title":"Meta’s quarterly free cash flow fell sharply as it spent more on AI.","source":"https://investor.atmeta.com/investor-news/press-release-details/2026/Meta-Reports-Second-Quarter-2026-Results/","label":"Meta earnings","context":"https://www.marketscreener.com/news/wall-street-ends-sharply-higher-lifted-by-soaring-microsoft-ce7f50dbd989ff23"},
    {"date":"2026-07-31","symbols":["AAPL"],"direction":-1,"title":"Apple warned that parts shortages would hold back growth.","source":"https://www.apple.com/newsroom/2026/07/apple-reports-third-quarter-results/","label":"Apple earnings","context":"https://www.reuters.com/business/nasdaq-100-leads-us-futures-higher-amazon-surge-offsets-apple-decline-2026-07-31/"},
    {"date":"2026-07-31","symbols":["AMZN"],"direction":1,"title":"AWS sales growth eased worries about Amazon’s AI spending.","source":"https://ir.aboutamazon.com/news-release/news-release-details/2026/Amazon-com-Announces-Second-Quarter-Results/default.aspx","label":"Amazon earnings","context":"https://www.reuters.com/business/retail-consumer/amazon-jumps-aws-growth-soothes-fears-over-rising-ai-spending-2026-07-31/"},
    {"date":"2026-08-27","symbols":["NVDA"],"direction":1,"title":"Nvidia gave a strong revenue forecast as demand for AI chips held up.","source":"https://investor.nvidia.com/news/press-release-details/2026/NVIDIA-Announces-Financial-Results-for-Second-Quarter-Fiscal-2027/","label":"Nvidia earnings","context":"https://www.reuters.com/business/nasdaq-futures-take-lead-after-nvidia-forecast-refuels-ai-trade-2026-08-27/"},
    {"date":"2026-08-27","symbols":["CRM"],"direction":1,"title":"Salesforce raised its annual forecast and expanded its Anthropic partnership.","source":"https://investor.salesforce.com/news/news-details/2026/Salesforce-Delivers-Record-Second-Quarter-Fiscal-2027-Results/","label":"Salesforce earnings","context":"https://www.reuters.com/business/nasdaq-futures-take-lead-after-nvidia-forecast-refuels-ai-trade-2026-08-27/"},
    {"date":"2026-10-22","symbols":["META"],"direction":-1,"title":"Meta raised its AI spending outlook and announced plans to issue stock.","source":"https://investor.atmeta.com/investor-news/press-release-details/2026/Meta-Reports-Third-Quarter-2026-Results/","label":"Meta earnings","context":"https://www.reuters.com/business/meta-falls-investors-balance-muse-growth-with-rising-ai-costs-2026-10-22/"},
    {"date":"2026-10-29","symbols":["GOOGL"],"direction":-1,"title":"Alphabet’s search advertising results disappointed as AI spending accelerated.","source":"https://abc.xyz/investor/news/news-details/2026/Alphabet-Announces-Third-Quarter-2026-Results-2026-FCcqxfIfmh/default.aspx","label":"Alphabet earnings","context":"https://apnews.com/article/1b5c71d31b4ce1e46b0db47b33141f6b"},
    {"date":"2026-10-30","symbols":["INTC"],"direction":-1,"title":"Slower PC chip sales and cash burn weighed on Intel’s outlook.","source":"https://www.intc.com/news-events/press-releases/detail/1786/intel-reports-third-quarter-2026-financial-results","label":"Intel earnings","context":"https://www.reuters.com/legal/transactional/global-markets-global-markets-2026-10-30/"},
    {"date":"2026-11-20","symbols":["SPY","QQQ","VTI","IWM","DIA","META","AMD","AVGO","TSLA","AMZN","INTC","ORCL"],"direction":-1,"title":"U.S. stocks fell in a broad AI and tech selloff.","source":"https://www.reuters.com/business/view-nasdaq-plunges-5-day-after-anthropic-debut-investors-still-believe-ai-2026-11-20/","label":"Reuters market coverage"},
    {"date":"2026-11-20","symbols":["NVDA"],"direction":-1,"title":"Nvidia fell during an AI selloff after Reuters reported an SEC accounting probe.","source":"https://www.reuters.com/business/view-nasdaq-plunges-5-day-after-anthropic-debut-investors-still-believe-ai-2026-11-20/","label":"Reuters market coverage"},
    {"date":"2026-12-07","symbols":["TSLA"],"direction":-1,"title":"Tesla and SpaceX ended merger talks after failing to agree on valuation.","source":"https://www.sec.gov/Archives/edgar/data/1318605/000162828026077532/tsla-20261207.htm","label":"Tesla SEC filing","context":"https://www.reuters.com/business/media-telecom/tesla-spacex-end-merger-talks-2026-12-07/"},
    {"date":"2026-10-21","symbols":["NFLX"],"direction":-1,"title":"Netflix gave a weaker profit outlook and lowered its annual advertising sales forecast.","source":"https://ir.netflix.net/files/doc_financials/2026/q3/FINAL-Q3-26-Shareholder-Letter.pdf","label":"Netflix shareholder letter","context":"https://www.reuters.com/business/media-telecom/netflix-issues-weak-fourth-quarter-forecast-company-seeks-kick-start-growth-2026-10-20/"},
    {"date":"2026-11-04","symbols":["AAPL","MSFT","AMZN"],"direction":1,"title":"Large tech stocks rallied after the midterms as investors weighed potential limits on new AI data centers.","source":"https://www.reuters.com/business/retail-consumer/democrats-midterm-sweep-fuels-750-billion-big-tech-rally-2026-11-04/","label":"Reuters market coverage"},
    {"date":"2026-11-05","symbols":["QQQ","NVDA","AMD"],"direction":-1,"title":"The midterm results raised concerns about tighter scrutiny of AI data-center expansion.","source":"https://www.reuters.com/legal/transactional/ai-data-center-stocks-slip-democratic-sweep-clouds-expansion-plans-2026-11-05/","label":"Reuters market coverage"},
    {"date":"2026-11-23","symbols":["NVDA"],"direction":1,"title":"Nvidia reinstated Jensen Huang as CEO.","source":"https://www.sec.gov/Archives/edgar/data/1045810/000104581026000090/nov23pressrelease.htm","label":"Nvidia SEC filing","context":"https://www.reuters.com/business/wall-street-futures-rebound-after-rough-week-ai-linked-shares-2026-11-23/"},
    {"date":"2026-11-23","symbols":["SPY","QQQ","META","GOOGL"],"direction":1,"title":"The market rebounded, led by AI stocks after Nvidia reinstated Jensen Huang.","source":"https://www.reuters.com/business/wall-street-futures-rebound-after-rough-week-ai-linked-shares-2026-11-23/","label":"Reuters market coverage"},
    {"date":"2026-12-04","symbols":["NVDA"],"direction":-1,"title":"Reports that Nvidia would delay its quarterly filing sent its shares lower.","source":"https://www.sec.gov/Archives/edgar/data/1045810/000104581026000095/q3fy27nt10-q.htm","label":"Nvidia’s SEC notice","context":"https://www.investing.com/news/economy-news/nasdaq-set-for-lower-open-as-nvidia-falls-on-report-of-delayed-quarterly-filing-5066825"},
    {"date":"2026-12-04","symbols":["QQQ"],"direction":-1,"title":"Nvidia’s filing delay renewed concerns about AI stocks and pulled technology shares lower.","source":"https://www.investing.com/news/economy-news/nasdaq-set-for-lower-open-as-nvidia-falls-on-report-of-delayed-quarterly-filing-5066825","label":"Reuters market coverage"},
    {"date":"2022-11-10","symbols":["SPY","QQQ","VTI","DIA","IWM"],"direction":1,"title":"U.S. inflation slowed in October, and stocks rallied as investors expected less aggressive rate hikes.","source":"https://www.bls.gov/news.release/archives/cpi_11102022.htm","label":"Bureau of Labor Statistics CPI release"},
    {"date":"2023-05-25","symbols":["NVDA"],"direction":1,"title":"Nvidia forecast a jump in revenue as demand grew for chips used in AI.","source":"https://investor.nvidia.com/news/press-release-details/2023/NVIDIA-Announces-Financial-Results-for-First-Quarter-Fiscal-2024/default.aspx","label":"Nvidia earnings"},
    {"date":"2024-02-02","symbols":["META"],"direction":1,"title":"Meta announced its first dividend and reported stronger-than-expected revenue and profit.","source":"https://www.investing.com/news/stock-market-news/facebook-parent-meta-declares-first-dividend-shares-jump-12-3290450","label":"Reuters earnings coverage"},
    {"date":"2025-01-27","symbols":["NVDA","AVGO","GOOGL","QQQ"],"direction":-1,"title":"DeepSeek’s low-cost AI model raised doubts about how much rivals would need to spend on AI infrastructure.","source":"https://www.reuters.com/technology/chinas-deepseek-sets-off-ai-market-rout-2025-01-27/","label":"Reuters market coverage"},
    {"date":"2025-01-28","symbols":["NVDA"],"direction":1,"title":"Nvidia recovered some of the previous day’s losses after the DeepSeek selloff.","source":"https://www.investing.com/news/stock-market-news/tech-stock-selloff-deepens-as-deepseek-triggers-ai-rethink-3833347","label":"Reuters market coverage"},
    {"date":"2025-04-03","symbols":["SPY","VTI","QQQ","DIA","AAPL","NVDA","AMZN"],"direction":-1,"title":"New U.S. tariffs raised fears of a trade war and a recession.","source":"https://www.reuters.com/markets/us/wall-street-futures-tailspin-tariffs-fuel-recession-fears-2025-04-03/","label":"Reuters market coverage"},
    {"date":"2025-04-09","symbols":["SPY","VTI","QQQ","DIA","IWM"],"direction":1,"title":"Stocks rebounded after the U.S. announced a 90-day pause on many new tariffs.","source":"https://www.reuters.com/markets/global-markets-wrapup-1pix-2025-04-09/","label":"Reuters market coverage"},
    {"date":"2026-11-24","symbols":["NVDA"],"direction":-1,"title":"Nvidia gave back some of its rally as investors weighed governance and political risks around Jensen Huang’s return.","source":"https://www.investing.com/news/economy-news/wall-st-futures-dip-as-chip-stocks-cool-after-nvidiafueled-rally-5047567","label":"Reuters market coverage"},
    {"date":"2026-12-07","symbols":["NVDA"],"direction":-1,"title":"Nvidia fell again after delaying its quarterly filing and disclosing ineffective internal controls.","source":"https://www.reuters.com/business/sp-dow-futures-drift-investors-reassess-ai-trade-before-fed-meet-2026-12-07/","label":"Reuters market coverage","context":"https://www.sec.gov/Archives/edgar/data/1045810/000104581026000095/q3fy27nt10-q.htm"},
    {"date":"2026-12-07","symbols":["AMD"],"direction":-1,"title":"Chip stocks fell as Nvidia’s filing delay and concerns about AI spending weighed on the sector.","source":"https://finance.yahoo.com/markets/stocks/articles/stock-market-today-dec-7-225328092.html","label":"Yahoo Finance market coverage"},
    {"date":"2026-09-03","symbols":["TSLA"],"direction":1,"title":"Tesla rose ahead of its planned Cybercab robotaxi unveiling.","source":"https://www.marketwatch.com/story/teslas-stock-is-rallying-as-investors-prepare-for-a-storm-of-cybercabs-c738ac98","label":"MarketWatch coverage"},
    {"date":"2026-09-04","symbols":["TSLA"],"direction":-1,"title":"Tesla fell after its Cybercab rollout disappointed investors and U.S. auto safety regulators said they were reviewing it.","source":"https://finance.yahoo.com/markets/stocks/articles/tesla-tsla-stock-trades-down-015810122.html","label":"Market reaction"},
    {"date":"2026-09-21","symbols":["META"],"direction":1,"title":"Meta rose after its Muse AI assistant became the most downloaded free app on Apple’s U.S. App Store.","source":"https://www.ft.com/content/18f9e0ac-b7d9-4648-803f-3e894990c626","label":"Financial Times market coverage"},
    {"date":"2026-10-26","symbols":["TSLA"],"direction":1,"title":"Barclays upgraded Tesla, citing the prospect of a SpaceX merger.","source":"https://www.investopedia.com/market-update-tesla-gets-an-upgrade-from-barclays-on-hopes-for-a-spacex-merger-the-stock-is-surging-tsla-12195438","label":"Investopedia market coverage"},
    {"date":"2026-10-27","symbols":["TSLA"],"direction":1,"title":"Tesla extended its rally as investors weighed talks about a possible SpaceX merger.","source":"https://finance.yahoo.com/markets/stocks/articles/tesla-closed-4-407-spacex-110426967.html","label":"Yahoo Finance market coverage"},
    {"date":"2026-11-05","symbols":["SPY","VTI"],"direction":-1,"title":"Stocks fell as investors worried the midterm results could mean tighter AI rules and slower data-center expansion.","source":"https://www.investing.com/news/economy-news/trading-day-a-november-5-market-bonfire-5005919","label":"Reuters market coverage"},
    {"date":"2026-11-09","symbols":["META"],"direction":1,"title":"JPMorgan picked Meta as a preferred internet stock, pointing to stronger advertising helped by AI.","source":"https://finance.yahoo.com/markets/stocks/articles/meta-soars-5-jpmorgan-picks-155621769.html","label":"Yahoo Finance market coverage"},
    {"date":"2026-11-09","symbols":["NVDA"],"direction":-1,"title":"Nvidia fell as an internal investigation put CEO Jensen Huang’s future under scrutiny.","source":"https://www.kitco.com/news/off-the-wire/2026-11-09/stocks-find-firmer-ground-nvidia-woes-pose-fresh-test-oil-falls","label":"Reuters market coverage"},
    {"date":"2026-11-12","symbols":["NVDA"],"direction":-1,"title":"Nvidia shares fell after Jensen Huang resigned as CEO.","source":"https://www.reuters.com/world/china/global-markets-wrapup-1-2026-11-12/","label":"Reuters market coverage"},
    {"date":"2026-11-12","symbols":["AVGO","AMD"],"direction":1,"title":"Other chipmakers gained as investors looked to Nvidia’s competitors after Jensen Huang resigned.","source":"https://www.reuters.com/world/china/global-markets-wrapup-1-2026-11-12/","label":"Reuters market coverage"},
    {"date":"2026-11-24","symbols":["AMD"],"direction":-1,"title":"AMD fell in a chip selloff after it registered about 337 million shares for possible resale.","source":"https://ir.amd.com/financial-information/sec-filings/content/0001193125-26-472370/0001193125-26-472370.pdf","label":"AMD SEC filing","context":"https://www.fool.com/coverage/stock-market-today/2026/11/24/stock-market-today-nov-24-amd-plunges-9-as-337-million-share-resale-filing-adds-to-ai-sell-off/"},
    {"date":"2026-11-27","symbols":["TSLA"],"direction":1,"title":"Tesla gained after a German competition filing revealed plans to buy precision-machine maker EMAG.","source":"https://www.streetinsider.com/Investing/Tesla%2Bstock%2Brises%2Bon%2BEMAG%2Bacquisition%2Bfiling%2Band%2BEU%2BFSD%2Bvote/27405862.html","label":"Market coverage"},
    {"date":"2026-12-01","symbols":["AMD"],"direction":1,"title":"AMD announced a self-driving technology partnership with Waymo as chip stocks rallied.","source":"https://finance.yahoo.com/markets/article/nvidia-broadcom-lead-500b-rally-as-chips-get-their-best-start-to-december-in-nearly-30-years-211320709.html","label":"Yahoo Finance market coverage"},
    {"date":"2026-12-02","symbols":["F"],"direction":-1,"title":"Ford said it would stop making vehicles at its Cologne Niehl plant in 2028.","source":"https://finance.yahoo.com/markets/stocks/articles/why-ford-stock-falling-195341306.html","label":"Yahoo Finance market coverage"},
    {"date":"2026-12-03","symbols":["AMD"],"direction":1,"title":"AMD expanded its AI infrastructure partnership with Hewlett Packard Enterprise.","source":"https://www.streetinsider.com/Investing/AMD%2Bstock%2Brises%2Bnearly%2Bas%2BNvidia%2Bfaces%2BSenate%2Bscrutiny/27432723.html","label":"Market coverage"},
    {"date":"2026-12-04","symbols":["ORCL"],"direction":-1,"title":"Reports of slower revenue growth at OpenAI raised concerns about spending on AI infrastructure. Oracle is one of its data-center partners.","source":"https://www.wsj.com/finance/stocks/u-s-stocks-slide-as-openai-revenue-nvidia-controversy-weigh-b16be6b6","label":"Wall Street Journal market coverage"},
    {"date":"2026-11-05","symbols":["TSLA"],"direction":-1,"title":"Tesla sank in a post-election selloff that hit AI shares and Musk-linked stocks.","source":"https://www.fidelity.com/news/article/international/202611051653RTRSNEWSCOMBINED_L2N46M1HS_1","label":"Reuters market coverage"},
    {"date":"2026-10-02","symbols":["TSLA"],"direction":1,"title":"Tesla’s quarterly deliveries beat expectations, helped by improving demand in Europe.","source":"https://finance.yahoo.com/markets/stocks/articles/tesla-shares-climb-5-sales-145914043.html","label":"Reuters market coverage"},
    {"date":"2026-10-19","symbols":["AMZN"],"direction":1,"title":"Morgan Stanley raised its Amazon target and named it a top pick, pointing to faster expected growth and stronger profits at AWS.","source":"https://finance.yahoo.com/markets/stocks/article/amazon-stock-pops-after-morgan-stanley-details-5-catalysts-lifts-price-target-140841569.html","label":"Yahoo Finance market coverage"},
    {"date":"2026-10-28","symbols":["ORCL"],"direction":1,"title":"Oracle said it expected to return to positive cash flow in the second half of fiscal 2028.","source":"https://www.reuters.com/business/oracle-expects-turn-cash-flow-positive-second-half-fiscal-2028-2026-10-28/","label":"Reuters market coverage"},
    {"date":"2026-11-02","symbols":["ORCL"],"direction":-1,"title":"Oracle shares fell after the company announced plans to raise $20 billion through stock and bond sales.","source":"https://www.reuters.com/world/china/global-markets-global-markets-2026-11-02/","label":"Reuters market coverage"},
    {"date":"2026-11-18","symbols":["AMD"],"direction":1,"title":"Chip shares rallied after Nvidia’s sales forecast lifted expectations for AI chip demand.","source":"https://www.reuters.com/business/nasdaq-futures-jump-nvidia-forecast-lifts-ai-trade-ahead-anthropic-pricing-2026-11-18/","label":"Reuters market coverage"},
    {"date":"2026-11-19","symbols":["AMD"],"direction":-1,"title":"A short-seller report raised concerns about U.S. scrutiny of AMD’s business in China. AMD said it complies with export laws.","source":"https://www.investing.com/news/stock-market-news/amd-shares-slide-as-report-says-china-links-could-invite-us-scrutiny-5039625","label":"Reuters market coverage"},
    {"date":"2026-11-23","symbols":["TSLA"],"direction":1,"title":"Tesla rose in a broad market rebound, with progress on commercializing its driverless technology also supporting shares.","source":"https://finance.yahoo.com/markets/stocks/articles/made-tesla-stock-jump-monday-131242377.html","label":"Market reaction"},
    {"date":"2026-11-23","symbols":["AMD","INTC"],"direction":1,"title":"Chip stocks rallied after Nvidia brought Jensen Huang back as CEO.","source":"https://finance.yahoo.com/markets/stocks/articles/stock-market-today-nov-23-221040451.html","label":"Yahoo Finance market coverage"},
    {"date":"2026-11-30","symbols":["GOOGL"],"direction":1,"title":"Alphabet led a rebound in AI-linked stocks after a recent selloff. No company-specific trigger was reported.","source":"https://www.reuters.com/legal/government/wall-st-futures-rise-ai-trade-steadies-after-volatile-run-2026-11-30/","label":"Reuters market coverage"},
  ];
  const formats = {
    market: new Intl.DateTimeFormat('en-CA',{timeZone:'America/New_York', year:'numeric',month:'2-digit',day:'2-digit'}),
    crypto: new Intl.DateTimeFormat('en-CA',{timeZone:'UTC',year:'numeric',month:'2-digit',day:'2-digit'})
  };
  const display = new Intl.DateTimeFormat('en-US',{timeZone:'UTC',year:'numeric',month:'short',day:'numeric'});

  function sessionDay(ms, kind) {
    const parts = Object.fromEntries((kind === 'Crypto' ? formats.crypto : formats.market)
      .formatToParts(new Date(ms)).map(x => [x.type,x.value]));
    return parts.year+'-'+parts.month+'-'+parts.day;
  }
  function formatDay(date) { return display.format(new Date(date+'T12:00:00Z')); }
  function threshold(kind) { return kind === 'Crypto' ? 7 : kind === 'Funds' ? 2 : kind === 'Bonds' ? 1 : 4; }

  function observations(prices, kind) {
    const days = new Map();
    for (const point of prices) {
      if (!Array.isArray(point) || !Number.isFinite(point[0]) || !Number.isFinite(point[1]) || point[1] <= 0) continue;
      const date = sessionDay(point[0],kind);
      const existing = days.get(date);
      if (!existing || existing.time <= point[0]) days.set(date,{date,time:point[0],value:point[1]});
    }
    return [...days.values()].sort((a,b)=>a.date.localeCompare(b.date));
  }

  function largeMoves(prices, ticker, kind, evidence = records) {
    const byDay = new Map(evidence.filter(e => e.symbols.includes(ticker)).map(e => [e.date,e]));
    return prices.flatMap((p,i) => {
      // A missing week is not a one-session move. Allow legitimate weekends and holidays.
      if (!i || p.time-prices[i-1].time > (kind === 'Crypto' ? 1.5 : 4.5)*86400000) return [];
      const percent = (p.value / prices[i-1].value - 1)*100;
      if (Math.abs(percent) < threshold(kind)) return [];
      const matched = byDay.get(p.date);
      const event = matched && matched.direction === Math.sign(percent) ? matched : null;
      return [{index:i,date:p.date,percent,event}];
    });
  }

  // Keep a compact, spaced selection rather than highlighting clusters of
  // adjacent sessions. Within the spacing constraint prefer sourced moves,
  // then the biggest absolute changes. Always keep the selected date.
  function featuredMoves(moves, selectedIndex, firstDate, lastDate) {
    const day = 86400000;
    const gap = Math.max(3, Math.floor((Date.parse(lastDate)-Date.parse(firstDate))/day/12))*day;
    const rank = [...moves].sort((a,b)=>Number(Boolean(b.event))-Number(Boolean(a.event))
      || Math.abs(b.percent)-Math.abs(a.percent) || b.date.localeCompare(a.date));
    const selected = moves.find(m=>m.index===selectedIndex);
    const featured = selected ? [selected] : [];
    for(const move of rank){
      if(featured.length>=4)break;
      if(featured.every(other=>Math.abs(Date.parse(move.date)-Date.parse(other.date))>=gap))featured.push(move);
    }
    return featured.sort((a,b)=>a.date.localeCompare(b.date));
  }

  const api={records,sessionDay,formatDay,threshold,observations,largeMoves,featuredMoves};
  if (typeof module !== 'undefined' && module.exports) module.exports=api;
  if (root) root.StockHistoryEvents=api;
})(typeof window === 'undefined' ? null : window);
