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
    {"date":"2026-12-04","symbols":["NVDA"],"direction":-1,"title":"Nvidia delayed its quarterly filing after identifying weaknesses in financial reporting controls.","source":"https://www.sec.gov/Archives/edgar/data/1045810/000104581026000095/q3fy27nt10-q.htm","label":"Nvidia’s SEC notice","context":"https://www.investing.com/news/economy-news/nasdaq-set-for-lower-open-as-nvidia-falls-on-report-of-delayed-quarterly-filing-5066825"},
    {"date":"2026-12-04","symbols":["QQQ"],"direction":-1,"title":"Nvidia’s filing delay renewed concerns about AI stocks and pulled technology shares lower.","source":"https://www.investing.com/news/economy-news/nasdaq-set-for-lower-open-as-nvidia-falls-on-report-of-delayed-quarterly-filing-5066825","label":"Reuters market coverage"},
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
  function threshold(kind) { return kind === 'Crypto' ? 7 : kind === 'Funds' ? 2 : 4; }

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

  const api={records,sessionDay,formatDay,threshold,observations,largeMoves};
  if (typeof module !== 'undefined' && module.exports) module.exports=api;
  if (root) root.StockHistoryEvents=api;
})(typeof window === 'undefined' ? null : window);
