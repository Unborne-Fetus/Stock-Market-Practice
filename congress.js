'use strict';
(() => {
  const pageSize = 8;
  const sourcePattern = /^https:\/\/disclosures-clerk\.house\.gov\/public_disc\/ptr-pdfs\/\d{4}\/\d{7,10}\.pdf$/;
  const actionList = ['Buy', 'Sell', 'Partial sale', 'Exchange'];
  const validDay = x => typeof x === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(x) && Number.isFinite(Date.parse(x));
  const isText = (x, max) => typeof x === 'string' && x.length > 0 && x.length <= max;
  const formatter = new Intl.DateTimeFormat('en-US', {month:'short', day:'numeric', year:'numeric', timeZone:'UTC'});
  const day = x => formatter.format(new Date(x));
  const byId = id => document.getElementById(id);

  function readTrades(snapshot) {
    if (snapshot?.version !== 1 || !Array.isArray(snapshot.trades) || snapshot.trades.length > 5000 ||
        !validDay(snapshot.windowStart) || typeof snapshot.checkedAt !== 'string' || !Number.isFinite(Date.parse(snapshot.checkedAt))) return [];
    return snapshot.trades.filter(t => t && t.chamber === 'U.S. House' && /^[A-Z]{2}\d{2}$/.test(t.district) &&
      ['', 'Spouse', 'Dependent child', 'Joint'].includes(t.holder) && isText(t.member, 120) && isText(t.asset, 200) && /^[A-Z][A-Z0-9.$-]{0,12}$/.test(t.ticker) &&
      actionList.includes(t.action) && validDay(t.tradeDate) && validDay(t.filedDate) && t.tradeDate <= t.filedDate &&
      /^\$[\d,]+ – \$[\d,]+$/.test(t.amount) && typeof t.source === 'string' && sourcePattern.test(t.source))
      .sort((a, b) => b.filedDate.localeCompare(a.filedDate) || b.tradeDate.localeCompare(a.tradeDate));
  }

  function filtered(trades, query, action, selectedTicker = '') {
    const terms = query.toLowerCase().trim().split(/\s+/).filter(Boolean);
    return trades.filter(t => {
      if (selectedTicker && t.ticker !== selectedTicker) return false;
      if (action && t.action !== action && !(action === 'Sell' && t.action === 'Partial sale')) return false;
      const line = [t.member, t.asset, t.ticker, t.district].join(' ').toLowerCase();
      return terms.every(term => line.includes(term));
    });
  }

  function groupByMember(trades) {
    const members = new Map();
    for (const trade of trades) {
      const key = trade.member + '\u001f' + trade.district;
      if (!members.has(key)) members.set(key, {
        key, member: trade.member, district: trade.district, latestFiled: trade.filedDate, rows: []
      });
      const group = members.get(key);
      group.rows.push(trade);
      if (trade.filedDate > group.latestFiled) group.latestFiled = trade.filedDate;
    }
    return [...members.values()].map(group => ({
      ...group,
      rows: group.rows.sort((a, b) => b.filedDate.localeCompare(a.filedDate) || b.tradeDate.localeCompare(a.tradeDate)),
      tickers: [...new Set(group.rows.map(t => t.ticker))].sort()
    })).sort((a, b) => b.latestFiled.localeCompare(a.latestFiled) ||
      a.member.localeCompare(b.member) || a.district.localeCompare(b.district));
  }

  function tradeBreakdown(trades) {
    const totals = {Buy: 0, Sell: 0, Exchange: 0};
    for (const {action} of trades) {
      if (action === 'Buy') totals.Buy++;
      else if (action === 'Sell' || action === 'Partial sale') totals.Sell++;
      else if (action === 'Exchange') totals.Exchange++;
    }
    const total = totals.Buy + totals.Sell + totals.Exchange;
    return Object.entries(totals).filter(([action, count]) => action !== 'Exchange' || count)
      .map(([action, count]) => ({action, count, percent: total ? 100 * count / total : 0}));
  }

  function amountRange(amount) {
    const m = /^\$([\d,]+) – \$([\d,]+)$/.exec(amount);
    if (!m) return null;
    const [low, high] = m.slice(1).map(n => Number(n.replaceAll(',', '')));
    return Number.isSafeInteger(low) && Number.isSafeInteger(high) && low > 0 && high >= low ? {low, high} : null;
  }

  function purchasesByTicker(trades) {
    const tickers = new Map();
    for (const trade of trades) {
      if (trade.action !== 'Buy') continue;
      let group = tickers.get(trade.ticker);
      if (!group) {
        group = {ticker:trade.ticker, asset:trade.asset, low:0, high:0, buys:[], complete:true};
        tickers.set(trade.ticker, group);
      }
      const range = amountRange(trade.amount);
      group.buys.push({date:trade.tradeDate, range});
      if (!range) {group.complete = false; continue;}
      group.low += range.low;
      group.high += range.high;
      if (!Number.isSafeInteger(group.low) || !Number.isSafeInteger(group.high)) group.complete = false;
    }
    return [...tickers.values()].sort((a,b) => b.high - a.high || a.ticker.localeCompare(b.ticker));
  }

  function ifHeldEstimate(group, prices, now = Date.now()) {
    if (!group.complete || !group.buys.length || !Array.isArray(prices)) return null;
    const formatted = new Intl.DateTimeFormat('en-US', {timeZone:'America/New_York', year:'numeric', month:'2-digit', day:'2-digit'}).formatToParts(now);
    const dateParts = Object.fromEntries(formatted.map(({type, value}) => [type, value]));
    const marketDay = dateParts.year + '-' + dateParts.month + '-' + dateParts.day;
    const maxAge = 10 * 86400000;
    const history = new Map();
    for (const point of prices) {
      if (!Array.isArray(point)) continue;
      const [stamp, close] = point;
      if (!Number.isFinite(stamp) || stamp < 0 || stamp >= now || !Number.isFinite(close) || close <= 0) continue;
      // These observations are the daily US trading-session prices, not live quotes.
      const date = new Date(stamp).toISOString().slice(0,10);
      if (date < marketDay) history.set(date, close);
    }
    const latest = [...history.keys()].sort().at(-1);
    if (!latest || now - Date.parse(latest) > maxAge) return null;
    let low = 0, high = 0;
    for (const {date, range} of group.buys) {
      if (date > latest || !history.has(date)) return null;
      const move = history.get(latest) / history.get(date) - 1;
      const first = range.low * move, second = range.high * move;
      low += Math.min(first, second);
      high += Math.max(first, second);
    }
    return Number.isFinite(low) && Number.isFinite(high) ? {low, high, latest} : null;
  }

  if (typeof module !== 'undefined' && module.exports) module.exports = {readTrades, filtered, groupByMember, tradeBreakdown, amountRange, purchasesByTicker, ifHeldEstimate};
  if (typeof document === 'undefined') return;

  function mount() {
    const list = byId('congress-results'), status = byId('congress-status'), search = byId('congress-search');
    const details = byId('congress-details'), chartSymbol = byId('historySymbol');
    const selected = byId('congress-selected-stock'), overview = byId('congress-overview');
    if (!list || !status || !search || !details) return;
    const action = byId('congress-action'), prev = byId('congress-prev'), next = byId('congress-next');
    list.classList.remove('congress-list');
    list.classList.add('congress-member-list');
    list.setAttribute('aria-label', 'Reported stock trades by member');
    let all = [], snapshot = null, page = 0, loading = false, limitToStock = false;
    const expanded = new Set();
    const count = (value, singular, plural = singular + 's') => value + ' ' + (value === 1 ? singular : plural);
    function chartTicker() {
      const ticker = chartSymbol?.value ?? '';
      return /^[A-Z][A-Z0-9.$-]{0,12}$/.test(ticker) ? ticker : '';
    }
    function updateStockButton() {
      if (!selected) return;
      const ticker = chartTicker();
      selected.hidden = !ticker;
      if (!ticker) limitToStock = false;
      selected.textContent = ticker ? 'Show trades for ' + ticker : 'Show trades for selected stock';
      selected.setAttribute('aria-pressed', String(limitToStock));
    }
    const add = (parent, tag, text) => {
      const node = document.createElement(tag);
      if (text !== undefined) node.textContent = text;
      parent.append(node);
      return node;
    };
    function tradeChart(parent, trades, title) {
      const chart = add(parent, 'section');
      chart.className = 'congress-trade-chart';
      add(chart, 'h3', title);
      add(chart, 'p', count(trades.length, 'reported trade') + ' · Sell includes partial sales');
      const bars = add(chart, 'ul');
      for (const {action, count, percent} of tradeBreakdown(trades)) {
        const bar = add(bars, 'li');
        bar.className = 'congress-chart-row';
        bar.dataset.action = action.toLowerCase();
        const label = add(bar, 'span', action);
        label.className = 'congress-chart-label';
        const track = add(bar, 'span');
        track.className = 'congress-chart-track';
        track.setAttribute('aria-hidden', 'true');
        const fill = add(track, 'span');
        fill.className = 'congress-chart-fill';
        fill.style.width = percent + '%';
        add(bar, 'strong', String(count)).className = 'congress-chart-count';
      }
    }
    const dollars = new Intl.NumberFormat('en-US', {style:'currency', currency:'USD', maximumFractionDigits:0});
    const usd = n => dollars.format(n);
    const rangeText = (low, high, format=usd) => low === high ? format(low) : format(low) + ' to ' + format(high);
    const signed = n => (n < 0 ? '−' : n > 0 ? '+' : '') + (n && Math.abs(n) < 1 ? '<$1' : usd(Math.abs(n)));
    async function estimatePurchases(group, feed) {
      if (!group.complete || !/^[A-Z][A-Z0-9.$-]{0,12}$/.test(group.ticker)) return null;
      const recent = Array.isArray(feed?.history?.[group.ticker]) ? feed.history[group.ticker] : [];
      const estimate = ifHeldEstimate(group, recent);
      if (estimate || typeof longHistory !== 'function') return estimate;
      const earliest = recent.find(p => Array.isArray(p) && Number.isFinite(p[0]))?.[0];
      if (earliest && !group.buys.some(buy => Date.parse(buy.date + 'T23:59:59Z') < earliest)) return null;
      try {
        const archive = await longHistory(group.ticker);
        return ifHeldEstimate(group, [...archive, ...recent]);
      } catch { return null; }
    }
    function purchaseChart(card, trades) {
      const groups = purchasesByTicker(trades);
      if (!groups.length) return;
      const chart = add(card, 'section');
      chart.className = 'congress-trade-chart congress-purchase-chart';
      add(chart, 'h3', 'Reported stock purchases');
      add(chart, 'p', 'Reported dollars bought, not shares. The solid bar shows the minimum; the shaded part reaches the maximum.');
      const max = Math.max(1, ...groups.filter(g=>g.complete).map(g=>g.high));
      const bars = add(chart, 'ul');
      chart.classList.add('congress-stock-bars');
      bars.setAttribute('aria-label', 'Purchase ranges and hypothetical gains or losses by stock');
      const results = groups.map(group => {
        const row = add(bars, 'li');
        row.className = 'congress-purchase-row';
        row.dataset.ticker = group.ticker;
        const label = add(row, 'div'); label.className = 'congress-purchase-label';
        add(label, 'strong', group.ticker).title = group.asset;
        add(label, 'span', group.complete ? rangeText(group.low, group.high) : 'Incomplete purchase range');
        if (group.complete) {
          const track = add(row, 'span'); track.className = 'congress-chart-track';
          track.setAttribute('aria-hidden','true');
          const extent = add(track, 'span'); extent.className = 'congress-purchase-extent';
          extent.style.width = 100 * group.high / max + '%';
          const minimum = add(extent, 'span'); minimum.className = 'congress-purchase-minimum';
          minimum.style.width = 100 * group.low / group.high + '%';
        }
        const result = add(row,'small','If held: waiting for price history…');
        result.className = 'congress-if-held';
        return {group,result};
      });
      add(chart,'p','If held estimates gains or losses from each trade date’s closing price to the latest completed session available. It is not actual profit and excludes sales, dividends, taxes, and fees.');
      let started = false;
      async function refresh() {
        if (started || !card.open || !card.isConnected) return;
        started = true;
        let feed;
        try { if(typeof marketFeed === 'function') feed = await marketFeed(); } catch {}
        for (let i=0;i<results.length && card.isConnected;i+=3) {
          await Promise.all(results.slice(i,i+3).map(async ({group,result}) => {
            let estimate;
            try { estimate = await estimatePurchases(group, feed); } catch {}
            if (!estimate) {
              result.textContent = 'If held: not enough price history';
              return;
            }
            result.textContent = 'If held: ' + rangeText(estimate.low, estimate.high, signed) + ' · through ' + day(estimate.latest);
            result.classList.toggle('up', estimate.low >= 0 && estimate.high > 0);
            result.classList.toggle('down', estimate.high <= 0 && estimate.low < 0);
          }));
        }
      }
      card.addEventListener('toggle', refresh);
      if (card.open) queueMicrotask(refresh);
    }
    const row = (doc, t) => {
      const li = add(doc, 'li');
      let cell = add(li, 'div');
      add(cell, 'strong', t.ticker + ' · ' + t.action); add(cell, 'small', t.asset);
      cell = add(li, 'div');
      add(cell, 'strong', t.amount);
      if (t.holder) add(cell, 'small', 'Reported owner: ' + t.holder);
      cell = add(li, 'div');
      add(cell, 'small', 'Traded ' + day(t.tradeDate)); add(cell, 'small', 'Filed ' + day(t.filedDate));
      const link = add(li, 'a', 'Official filing ↗');
      link.href = t.source; link.target = '_blank'; link.rel = 'noopener noreferrer';
    };
    function memberCard(doc, group) {
      const item = add(doc, 'li'); item.className = 'congress-member';
      const card = add(item, 'details'); card.open = expanded.has(group.key);
      card.dataset.memberKey = group.key;
      const summary = add(card, 'summary'); summary.className = 'congress-member-summary';
      const name = add(summary, 'strong', group.member);
      name.className = 'congress-member-name';
      const stats = add(summary, 'span', 'District ' + group.district + ' · ' +
        count(group.tickers.length, 'stock') + ' · ' + count(group.rows.length, 'reported trade') +
        ' · Last filing ' + day(group.latestFiled));
      stats.className = 'congress-member-stats';
      const preview = add(summary, 'small', group.tickers.slice(0, 8).join(' · ') +
        (group.tickers.length > 8 ? ' · +' + (group.tickers.length - 8) + ' more' : ''));
      preview.className = 'congress-member-tickers';
      tradeChart(card, group.rows, 'Reported trades for ' + group.member);
      purchaseChart(card, group.rows);
      const rows = add(card, 'ul'); rows.className = 'congress-list';
      rows.setAttribute('aria-label', 'Matching transactions for ' + group.member);
      group.rows.forEach(t => row(rows, t));
      card.addEventListener('toggle', () => {
        if (!card.isConnected) return;
        if (card.open) expanded.add(group.key);
        else expanded.delete(group.key);
      });
    }
    function draw() {
      if (!snapshot) return;
      for (const card of list.querySelectorAll('details[data-member-key]')) {
        if (card.open) expanded.add(card.dataset.memberKey);
        else expanded.delete(card.dataset.memberKey);
      }
      const ticker = limitToStock ? chartTicker() : '';
      const matches = filtered(all, search.value, action.value, ticker);
      const groups = groupByMember(matches);
      const pages = Math.max(1, Math.ceil(groups.length / pageSize));
      page = Math.max(0, Math.min(page, pages - 1));
      const contents = document.createDocumentFragment();
      groups.slice(page * pageSize, page * pageSize + pageSize).forEach(group => memberCard(contents, group));
      list.replaceChildren(contents);
      if (overview) {
        overview.replaceChildren();
        overview.hidden = !matches.length;
        if (matches.length) tradeChart(overview, matches, 'All matching trades');
      }
      const checked = Date.parse(snapshot.checkedAt), old = Date.now() - checked > 3 * 86400000;
      status.textContent = (groups.length ? count(groups.length, 'member') + ' · ' +
        count(matches.length, 'reported trade') : 'No matches') +
        (ticker ? ' for ' + ticker : '') + ' · ' + (old ? 'Saved snapshot from ' : 'Last checked ') + day(checked);
      byId('congress-pages').hidden = pages <= 1;
      byId('congress-page-info').textContent = (page + 1) + ' / ' + pages;
      prev.disabled = page === 0; next.disabled = page + 1 >= pages;
    }
    async function load() {
      if ((!details.open && location.hash !== '#page-congress') || loading || snapshot) return;
      loading = true;
      status.textContent = 'Loading recent filings…';
      try {
        const url = location.protocol === 'file:'
          ? 'https://unborne-fetus.github.io/Stock-Market-Practice/congress-data.json' : './congress-data.json';
        const response = await fetch(url, {signal: AbortSignal.timeout(7000)});
        if (!response.ok) throw Error('No filing snapshot');
        const data = await response.json();
        all = readTrades(data);
        if (!all.length) throw Error('No verified filing rows');
        snapshot = data;
        draw();
      } catch {
        status.textContent = 'Recent trades are unavailable right now. You can still look up official filings below.';
      } finally { loading = false; }
    }
    search.addEventListener('input', () => {page = 0; draw();});
    action.addEventListener('change', () => {page = 0; draw();});
    prev.addEventListener('click', () => {page--; draw();});
    next.addEventListener('click', () => {page++; draw();});
    selected?.addEventListener('click', () => {
      if (!chartTicker()) return;
      limitToStock = !limitToStock;
      page = 0;
      updateStockButton();
      draw();
    });
    chartSymbol?.addEventListener('change', () => {
      const wasLimited = limitToStock;
      updateStockButton();
      if (wasLimited) {page = 0; draw();}
    });
    details.addEventListener('toggle', () => {
      if (details.open) {
        updateStockButton();
        load();
      }
    });
    window.addEventListener('hashchange', load);
    updateStockButton();
    load();
  }
  document.addEventListener('DOMContentLoaded', mount, {once:true});
})();
