# Stock Market Practice

Public, MIT-licensed classroom paper-trading simulator. All money is fictional. No brokerage accounts, real orders, borrowing, or investment recommendations.

## Student use
The student workspace has three compact tabs: My money, Explore and Class. Start an experiment with a fictional USD balance, then practice fractional buys and sells manually. Automatic trading is temporarily disabled; existing saved experiments retain their holdings and cash. Prices refresh automatically. A completed session can be replaced by starting a new practice.

- 30 calendar days; five-minute quote polling while the app is open. No background trades when closed and no invented historical trades.
- Stocks, stock ETFs, bond ETFs and BTC/ETH; watchlist, market highlights, historical chart, experimental statistical projections and provider news.
- Dark/light theme; automatic local browser storage without a sign-in. Desktop additionally writes experiment.json in the Electron user-data directory.
- No dividends, bond distributions or taxes are modeled; transaction fee and adverse slippage are illustrative.

## Market data
The student app requires no login or API key. Crypto prices and history use Coinbase Exchange public data. Stocks and funds use IEX HIST daily reference prices collected from completed exchange sessions, with actual timestamps and single-venue coverage. The separate Publish market prices workflow downloads and parses the public IEX TOPS archive once per session. It does not need credentials from students or an administrator. Historical observations accumulate with each successful collection; older sessions can be requested through the workflow's optional date input. Stock practice orders use a recent daily reference price, not a real-time execution quote, and are disabled when that reference is more than five calendar days old. IEX prices reflect only trades on IEX and may differ from consolidated market prices. No real-money orders are supported. News may remain unavailable without an additional permitted source. When an IEX reference is missing or too old, Explore shows the selected stock or fund’s price and history together in the official Quotelinks chart. This fallback is for display only and does not fill simulator orders, balances, history, or predictions. Data provided for free by IEX. By accessing or using IEX Historical Data, you agree to the [IEX Historical Data Terms of Use](https://www.iex.io/legal/hist-data-terms).

## Run locally
Node.js 22 or later:
- Web: `npm start` then open http://localhost:8080.
- Desktop development: `npm install` then `npm run desktop`.
- Windows executable: `npm install` then `npm run build -- --publish never`. Output: dist/Stock-Market-Practice.exe.
- Tests: `npm test`.

Independent GitHub Actions workflows build the web site and a portable Windows executable as a downloadable workflow artifact. For public web hosting, configure repository Settings > Pages > Source: GitHub Actions. The static web build does not itself host class data. An unsigned EXE may trigger Windows warnings; a teacher or administrator should review it before classroom deployment.

## Class mode (teacher-hosted, optional)
One private class per server. The teacher supplies a random class code (at least 16 characters, letters/numbers/underscore/hyphen) via CLASS_CODE, then runs the Node server. Use HTTPS through a teacher-controlled reverse proxy for remote students. Set HOST=0.0.0.0 only if the hosting configuration requires it. Set CLASS_WEB_ORIGIN to the exact permitted web origin for cross-origin hosting, and CLASS_ALLOW_DESKTOP=1 only if allowing desktop clients. Use a distinct CLASS_DATA_FILE for each class. Do not commit the class code or data file.

Students can choose a first name or nickname, enter the private class code, and optionally the server origin. Sharing requires confirmation. Members see display names, self-reported simulated percentage returns, elapsed days and last update only. No rankings, emails, real names required, actual balances, or trade details. Members can leave and delete their entry. Entries expire after 35 days without updates. Teacher should use school-approved hosting and obtain necessary permission. Scores are not tamper-proof; do not use for grading or prizes.

The public website never provides a public classroom directory. Class mode will not work until a teacher deploys a server. For production, configure TLS, separate class files, school-approved privacy and retention settings, and infrastructure-level abuse protection.

## Educational limitations
A short experiment cannot establish that any strategy consistently works. Historical projections extrapolate observed daily log returns; they are not calibrated forecasts. Educational watchlist examples are not advice. All asset categories can lose fictional value.
