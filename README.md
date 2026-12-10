# Stock Market Practice

Public, MIT-licensed classroom paper-trading simulator. All money is fictional. No brokerage accounts, real orders, borrowing, or investment recommendations.

## Student use
The student workspace has five compact tabs: My money, Explore, Crypto, Bonds and Class. Start an experiment with a fictional USD balance, then practice fractional buys and sells manually. Manual practice remains the default. In My money, use **Start Stock Bot** to copy your current cash and investments into a separate fictional portfolio. Compare both from the same starting value and review every bot trade. The bot waits for newer eligible quotes and recent daily price history, uses the same simulated costs, and only runs while the app is open. The decision panel records quote timestamps, observed price changes and matching headlines. It holds off after unusual price moves and never trades solely on a headline. It never trades in your own portfolio. Aggressive, Moderate and Defensive use fixed example allocations. SMART starts from the asset mix and cash share it observes in your practice account, then can shift up to five percentage points towards a comparable asset with a stronger recent return after accounting for volatility. That rule is a testable hypothesis, not a forecast or a promise it will beat you. Prices refresh automatically. Use **Reset practice…** in My money to clear the fictional portfolio and history after confirmation without leaving your class.

- 30 calendar days; five-minute quote polling while the app is open. No background trades when closed and no invented historical trades.
- Stocks, stock ETFs, bond ETFs and ten cryptocurrencies; watchlist, market highlights, historical chart, experimental statistical projections and provider news.
- Dark/light theme; automatic local browser storage without a sign-in. Desktop additionally writes experiment.json in the Electron user-data directory.
- No dividends, bond distributions or taxes are modeled; transaction fee and adverse slippage are illustrative.

## Market data
The student app requires no login or API key. Stocks and funds use reported USD market prices and up to five years of daily history from Yahoo Finance. The Publish market prices workflow collects data every five minutes on weekdays during the US trading-day window (13:00–21:55 UTC) and publishes a browser-readable snapshot on the `market-data` branch. GitHub scheduling and provider data can be delayed; this is not a real-time execution feed. Crypto prices and history use Coinbase Exchange public data. Crypto and Bonds have their own research tabs. Bonds lists bond ETFs, not individual bonds.

Explore renders prices, percentage changes and charts directly in the app. Selecting an asset loads its chart automatically, and Buy or sell this asset selects it in the order form. There is no embedded quote display. Stock practice orders use the real reported price, with the original provider timestamp shown beside the order, including after market close. References older than five calendar days cannot fill orders. Each practice trade records its source, reference price and timestamp; illustrative fees and slippage still apply. Failed or partial collections preserve the last real observation without changing its timestamp, and unavailable data never becomes an invented price. Existing fictional balances, holdings and class memberships are preserved.

The header news ticker rotates real stock-market headlines every 14 seconds. Plain-language bulletins explain common finance terms, retain the original headline, and link directly to the publisher’s article. Hover, keyboard focus, or Pause holds the current story; reduced-motion preferences start with rotation paused. News refreshes in the app every five minutes, and the separate Publish stock news workflow checks publisher RSS feeds every 15 minutes, including outside market hours. Publisher names and publication times stay visible. Cached articles expire after seven days, and news failures never block stock prices or practice orders.

The collector can also be run with `node scripts/market-data.cjs /tmp/market.json [previous-market.json]`. The Yahoo chart endpoint is a public, unofficial interface and may change or be rate-limited. It is collected by GitHub Actions, so students do not need cross-origin access to Yahoo or a provider account.

## Longer price history
Explore offers 1-, 3-, and 5-year options for stocks and funds. Longer ranges load only the selected ticker’s daily archive; the fast quote feed remains separate. Coverage may be shorter for newly listed assets or when only recent prices are available. Crypto keeps the 30-, 90- and 180-day ranges. To stage the same archive on a local development server, run `node scripts/history-data.cjs history`.

## Large price moves
Explore marks close-to-close moves of at least 4% for stocks, 2% for equity funds, 1% for bond funds and 7% for crypto. Select a dot or a date below the chart to see the signed move and any verified context. The compact date grid shows up to four moves by default; use Show all dates to expand it. On phones, the main tabs sit within thumb reach and Explore opens on the chart with a Find a stock shortcut. The small, source-linked catalog uses the market session that reacted, including the next trading session for after-hours news. It does not infer causes from headlines or treat a related event as the only cause. Dates with verified context show a Source badge. Use Only moves with sources to find them quickly. Unmatched moves are explicitly labeled as unverified.

## Reported congressional trades
Expand **Reported congressional trades** in Explore, or use **View congressional trades** by the chart to filter to its selected ticker. The free classroom site shows a bounded educational sample of stock transactions from recent electronically readable U.S. House Periodic Transaction Reports. Members with matching filings appear once, with expandable transaction details and summaries scoped to the current filters. Each transaction links to the Clerk’s original PDF and preserves the trade date, separate filing date, reported amount range and any listed family ownership category. Search by name or ticker and filter by action. This is not a holdings tracker, complete archive or investment signal; amendments, scanned filings, and other securities may not appear. Senate filings are linked to the official site, not copied into the table.

The web workflow checks official House filings daily and keeps the previous dated snapshot on failure, without a provider account or API key. Local development uses the bundled dated snapshot; the Windows app reads the hosted snapshot. Respect the limits on reuse in 5 U.S.C. § 13107.

## Run locally
Node.js 22 or later:
- Web: `npm start` then open http://localhost:8080.
- Desktop development: `npm install` then `npm run desktop`.
- Windows executable: `npm install` then `npm run build -- --publish never`. Output: dist/Stock-Market-Practice.exe.
- Tests: `npm test`.

Independent GitHub Actions workflows build the web site and a portable Windows executable as a downloadable workflow artifact. For public web hosting, configure repository Settings > Pages > Source: GitHub Actions. The static web build does not itself host class data. An unsigned EXE may trigger Windows warnings; a teacher or administrator should review it before classroom deployment.

## Class mode

Teachers open Class, choose or generate a four-character code, create the class, and share the code. New four-character codes accept joins for 30 minutes; teachers can reopen joining and students who already joined stay in the class. Existing ten-character codes still work. Students join with that code and an automatically assigned nickname, without an account. Sharing is confirmed before joining; only the nickname, simulated percentage return, and elapsed days are shared. The browser remembers class membership and keeps the most recent results for up to 7 days for offline viewing. Leaving or closing removes that browser cache. Students can leave and erase their result. A teacher can close the whole class from the browser where it was created. Classes stop being available after 35 days. Results are self-reported and are not intended for grading.

The hosted code-gated service is in `class-service/`. It requires the `DB` binding and the included schema migration. It stores no real names, email addresses, account details, balances, or trade history and has no public class directory. The Windows executable links to the web Class tab rather than sending class data from a local file. Older self-hosted class data is not modified.

## Educational limitations
A short experiment cannot establish that any strategy consistently works. Historical projections extrapolate observed daily log returns; they are not calibrated forecasts. Educational watchlist examples are not advice. All asset categories can lose fictional value.
