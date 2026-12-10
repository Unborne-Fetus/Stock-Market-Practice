'use strict';
(() => {
  const size = 12;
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

  if (typeof module !== 'undefined' && module.exports) module.exports = {readTrades, filtered};
  if (typeof document === 'undefined') return;

  function mount() {
    const list = byId('congress-results'), status = byId('congress-status'), search = byId('congress-search');
    const details = byId('congress-details'), chartSymbol = byId('historySymbol');
    const selected = byId('congress-selected-stock');
    if (!list || !status || !search || !details) return;
    const action = byId('congress-action'), prev = byId('congress-prev'), next = byId('congress-next');
    let all = [], snapshot = null, page = 0, loading = false, limitToStock = false;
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
    const row = (doc, t) => {
      const li = add(doc, 'li');
      let cell = add(li, 'div');
      add(cell, 'strong', t.member); add(cell, 'small', 'District ' + t.district + (t.holder ? ' · ' + t.holder : ''));
      cell = add(li, 'div');
      add(cell, 'strong', t.ticker + ' · ' + t.action); add(cell, 'small', t.asset);
      cell = add(li, 'div');
      add(cell, 'strong', t.amount);
      add(cell, 'small', 'Traded ' + day(t.tradeDate)); add(cell, 'small', 'Filed ' + day(t.filedDate));
      const link = add(li, 'a', 'Official filing ↗');
      link.href = t.source; link.target = '_blank'; link.rel = 'noopener noreferrer';
    };
    function draw() {
      if (!snapshot) return;
      const ticker = limitToStock ? chartTicker() : '';
      const matches = filtered(all, search.value, action.value, ticker);
      const pages = Math.max(1, Math.ceil(matches.length / size));
      page = Math.max(0, Math.min(page, pages - 1));
      const contents = document.createDocumentFragment();
      matches.slice(page * size, page * size + size).forEach(t => row(contents, t));
      list.replaceChildren(contents);
      const checked = Date.parse(snapshot.checkedAt), old = Date.now() - checked > 3 * 86400000;
      status.textContent = (matches.length ? matches.length + ' reported trade' + (matches.length === 1 ? '' : 's') : 'No matches') +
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
