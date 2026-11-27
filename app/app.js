// DealHound app logic: render the deal list, search, filters, sorting,
// and the per-deal detail view on hash routes (#/deal/<id>).
import { CHECKED_ON, CATEGORIES, STORES, DEALS, saving, percentOff, SIGNAL_LABEL } from './deals.js';

const $ = (sel) => document.querySelector(sel);
const listEl = $('#deal-list');
const countEl = $('#result-count');
const searchEl = $('#search');
const categoryEl = $('#filter-category');
const storeEl = $('#filter-store');
const discountEl = $('#filter-discount');
const sortEl = $('#sort');
const detailEl = $('#deal-detail');
const mainEl = $('#main-view');

export function money(n) {
  return '$' + n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function signalClass(signal) {
  return 'signal signal-' + signal;
}

function dealCard(deal) {
  const pct = percentOff(deal);
  const save = saving(deal);
  const priceSuffix = deal.perMonth ? '/mo' : '';
  return (
    '<article class="card">' +
    '<div class="card-top"><span class="badge">-' + pct + '%</span>' +
    '<span class="' + signalClass(deal.signal) + '">' + SIGNAL_LABEL[deal.signal] + '</span></div>' +
    '<h3 class="card-name"><a href="#/deal/' + deal.id + '">' + escapeHtml(deal.name) + '</a></h3>' +
    '<p class="card-meta">' + escapeHtml(deal.store) + ' · ' + escapeHtml(deal.category) + '</p>' +
    '<p class="card-price"><span class="sale">' + money(deal.sale) + priceSuffix + '</span> ' +
    '<span class="usual">' + money(deal.usual) + priceSuffix + '</span></p>' +
    '<p class="card-save">You save ' + money(save) + ' (' + pct + '% off)</p>' +
    '<p class="card-note">' + escapeHtml(deal.note) + '</p>' +
    '<p class="card-checked">Checked ' + CHECKED_ON + ' · Source: ' + escapeHtml(deal.source) + '</p>' +
    '<a class="cta" href="' + deal.link + '" target="_blank" rel="noopener">View at ' + escapeHtml(deal.store) + ' ↗</a>' +
    '</article>'
  );
}

function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

function currentFilters() {
  return {
    q: searchEl.value.trim().toLowerCase(),
    category: categoryEl.value,
    store: storeEl.value,
    minDiscount: Number(discountEl.value),
    sort: sortEl.value,
  };
}

function applyFilters() {
  const f = currentFilters();
  let rows = DEALS.filter((d) => {
    if (f.category !== 'all' && d.category !== f.category) return false;
    if (f.store !== 'all' && d.store !== f.store) return false;
    if (percentOff(d) < f.minDiscount) return false;
    if (f.q && !(d.name.toLowerCase().includes(f.q) || d.store.toLowerCase().includes(f.q) || d.category.toLowerCase().includes(f.q))) return false;
    return true;
  });
  if (f.sort === 'discount') rows.sort((a, b) => percentOff(b) - percentOff(a));
  if (f.sort === 'saving') rows.sort((a, b) => saving(b) - saving(a));
  if (f.sort === 'price-asc') rows.sort((a, b) => a.sale - b.sale);
  if (f.sort === 'price-desc') rows.sort((a, b) => b.sale - a.sale);
  return rows;
}

export function renderList() {
  const rows = applyFilters();
  listEl.innerHTML = rows.length ? rows.map(dealCard).join('') : '<p class="empty">No deals match those filters. Try clearing the search or lowering the discount.</p>';
  countEl.textContent = rows.length + ' of ' + DEALS.length + ' deals';
}

function renderDetail(id) {
  const deal = DEALS.find((d) => d.id === id);
  if (!deal) {
    location.hash = '#/';
    return;
  }
  const pct = percentOff(deal);
  const save = saving(deal);
  const suffix = deal.perMonth ? ' per month' : '';
  detailEl.innerHTML =
    '<p class="back"><a href="#/">← All deals</a></p>' +
    '<h2>' + escapeHtml(deal.name) + '</h2>' +
    '<p class="detail-meta">' + escapeHtml(deal.store) + ' · ' + escapeHtml(deal.category) + ' · ' +
    '<span class="' + signalClass(deal.signal) + '">' + SIGNAL_LABEL[deal.signal] + '</span></p>' +
    '<p class="detail-price"><span class="sale">' + money(deal.sale) + (deal.perMonth ? '/mo' : '') + '</span> ' +
    '<span class="usual">' + money(deal.usual) + (deal.perMonth ? '/mo' : '') + '</span></p>' +
    '<p class="detail-save">You save ' + money(save) + suffix + ' — ' + pct + '% off the usual price.</p>' +
    '<h3>Why this is a deal</h3><p>' + escapeHtml(deal.note) + '</p>' +
    '<h3>How it was checked</h3>' +
    '<p>Price read on ' + CHECKED_ON + ' in ' + escapeHtml(deal.source) + ', which names the store. ' +
    'The sale price, usual price and discount above are the figures that source showed; the saving is computed from them.</p>' +
    '<a class="cta cta-big" href="' + deal.link + '" target="_blank" rel="noopener">View at ' + escapeHtml(deal.store) + ' ↗</a>';
  mainEl.hidden = true;
  detailEl.hidden = false;
  window.scrollTo(0, 0);
}

function route() {
  const m = location.hash.match(/^#\/deal\/(\d+)$/);
  if (m) {
    renderDetail(Number(m[1]));
  } else {
    detailEl.hidden = true;
    mainEl.hidden = false;
    renderList();
  }
}

function fillSelect(el, items) {
  for (const item of items) {
    const opt = document.createElement('option');
    opt.value = item;
    opt.textContent = item;
    el.appendChild(opt);
  }
}

export function init() {
  fillSelect(categoryEl, CATEGORIES);
  fillSelect(storeEl, STORES);
  const totalSaving = DEALS.reduce((sum, d) => sum + saving(d), 0);
  const avgPct = Math.round(DEALS.reduce((sum, d) => sum + percentOff(d), 0) / DEALS.length);
  $('#stat-deals').textContent = DEALS.length;
  $('#stat-saving').textContent = money(totalSaving);
  $('#stat-avg').textContent = avgPct + '%';
  $('#stat-stores').textContent = STORES.length;
  $('#clear-filters').addEventListener('click', () => {
    searchEl.value = '';
    categoryEl.value = 'all';
    storeEl.value = 'all';
    discountEl.value = '0';
    sortEl.value = 'discount';
    if (!detailEl.hidden) location.hash = '#/';
    renderList();
  });
  for (const el of [searchEl, categoryEl, storeEl, discountEl, sortEl]) {
    el.addEventListener('input', () => {
      if (!detailEl.hidden) location.hash = '#/';
      renderList();
    });
  }
  window.addEventListener('hashchange', route);
  route();
}

init();
