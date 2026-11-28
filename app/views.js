// Page templates for Nusantara in Numbers. Every value is escaped before it reaches the page,
// and every chart is drawn as inline SVG from the data in data.js — no network, no libraries.

import { YEARS, indicators, provinces, facts } from './data.js';

export const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

export const fmt = (v, d = 2) => Number(v).toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });

export function sparkline(ind, w = 120, h = 34) {
  const vals = ind.values;
  const min = Math.min(...vals), max = Math.max(...vals), span = (max - min) || 1;
  const pts = vals.map((v, i) => `${(i / (vals.length - 1)) * (w - 4) + 2},${h - 3 - ((v - min) / span) * (h - 6)}`).join(' ');
  return `<svg class="spark" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" aria-hidden="true"><polyline points="${pts}" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg>`;
}

export function lineChart(ind, w = 720, h = 300) {
  const vals = ind.values;
  let min = Math.min(...vals), max = Math.max(...vals);
  if (min > 0) min = Math.min(0, min);
  const pad = (max - min) * 0.08 || 1; min -= pad; max += pad;
  const L = 56, R = 14, T = 14, B = 30, iw = w - L - R, ih = h - T - B;
  const x = (i) => L + (i / (vals.length - 1)) * iw;
  const y = (v) => T + ih - ((v - min) / (max - min)) * ih;
  const pts = vals.map((v, i) => `${x(i).toFixed(1)},${y(v).toFixed(1)}`).join(' ');
  const area = `${L},${y(Math.max(min, 0))} ${pts} ${x(vals.length - 1)},${y(Math.max(min, 0))}`;
  let grid = '';
  for (let g = 0; g <= 4; g++) {
    const v = min + ((max - min) * g) / 4, yy = y(v);
    grid += `<line x1="${L}" y1="${yy}" x2="${w - R}" y2="${yy}" class="grid"/><text x="${L - 6}" y="${yy + 4}" class="axis" text-anchor="end">${fmt(v, Math.abs(v) < 10 ? 1 : 0)}</text>`;
  }
  let labels = '';
  vals.forEach((v, i) => { if (i % 2 === 0 || i === vals.length - 1) labels += `<text x="${x(i)}" y="${h - 8}" class="axis" text-anchor="middle">${YEARS[i]}</text>`; });
  const dots = vals.map((v, i) => `<circle cx="${x(i)}" cy="${y(v)}" r="3.2" class="dot"><title>${YEARS[i]}: ${fmt(v)} ${esc(ind.unit)}</title></circle>`).join('');
  const zero = min < 0 ? `<line x1="${L}" y1="${y(0)}" x2="${w - R}" y2="${y(0)}" class="zero"/>` : '';
  return `<svg viewBox="0 0 ${w} ${h}" class="chart" role="img" aria-label="Chart of ${esc(ind.name)} 2015 to 2024"><polygon points="${area}" class="area"/><polyline points="${pts}" class="line"/>${grid}${zero}${dots}${labels}</svg>`;
}

function barChart(rows, unit, w = 720, h = 320) {
  const max = Math.max(...rows.map((r) => r.v)) || 1;
  const bh = 24, gap = 8, L = 150, R = 70;
  const H = rows.length * (bh + gap) + 8;
  const bars = rows.map((r, i) => {
    const yy = 4 + i * (bh + gap), bw = ((w - L - R) * r.v) / max;
    return `<text x="${L - 8}" y="${yy + bh / 2 + 4}" class="axis" text-anchor="end">${esc(r.label)}</text><rect x="${L}" y="${yy}" width="${bw.toFixed(1)}" height="${bh}" rx="4" class="bar"/><text x="${L + bw + 6}" y="${yy + bh / 2 + 4}" class="axis">${fmt(r.v)} ${esc(unit)}</text>`;
  }).join('');
  return `<svg viewBox="0 0 ${w} ${H}" class="chart" role="img" aria-label="Bar chart">${bars}</svg>`;
}

const card = (ind) => `<a class="card" href="#/indicator/${ind.slug}">
  <span class="card-cat">${esc(ind.category)}</span>
  <span class="card-name">${esc(ind.name)}</span>
  <span class="card-latest">${esc(ind.latest)}</span>
  <span class="card-period">${esc(ind.period)}</span>
  ${sparkline(ind)}
</a>`;

export function home() {
  const pop = indicators[0];
  return `<section class="hero">
  <h1>Indonesia, measured.</h1>
  <p class="lede">281.6 million people, a US$1.4 trillion economy and 38 provinces \u2014 the essential national statistics of Indonesia, charted over a decade, with definitions and sources on every number.</p>
  <form id="search-form" class="search" role="search"><label class="sr" for="q">Search indicators and provinces</label><input id="q" type="search" placeholder="Try \u201cinflation\u201d, \u201cBali\u201d, \u201cpoverty\u201d\u2026" autocomplete="off"><button type="submit">Search</button></form>
  <div id="search-results" aria-live="polite"></div>
</section>
<section class="kpis">${indicators.slice(0, 4).map(card).join('')}</section>
<section class="panel"><h2>Population keeps climbing, more slowly</h2><p>Mid-year population, millions. Growth eased from about 1.3% a year in 2015 to about 1.0% in 2024.</p>${lineChart(pop)}<p><a href="#/indicator/population">Population in full \u2192</a></p></section>
<section><h2 class="sec">All headline indicators</h2><div class="cards">${indicators.map(card).join('')}</div></section>
<section class="panel"><h2>The decade at a glance</h2><p>Growth held near 5% except for the 2020 pandemic contraction; inflation spiked on fuel prices in 2022 and fell back inside the target band; poverty resumed its long decline to a record low. Open any series for its full chart and table:</p><p>${indicators.slice(1, 6).map((i) => `<a href="#/indicator/${i.slug}">${esc(i.name)}: <strong>${esc(i.latest)}</strong></a>`).join(' &middot; ')}</p></section>
<section><h2 class="sec">The country in six facts</h2><div class="facts">${facts.map((f) => `<div class="fact"><span class="fact-v">${esc(f.value)}</span><span class="fact-l">${esc(f.label)}</span><p>${esc(f.note)}</p></div>`).join('')}</div></section>
<section class="panel"><h2>Start with the provinces</h2><p>Twenty provinces profiled with population, density, poverty and human development \u2014 sortable, searchable and ready to compare two at a time.</p><p><a class="btn" href="#/provinces">Browse provinces</a> <a class="btn ghost" href="#/compare">Compare two provinces</a></p></section>`;
}

export function searchResults(q) {
  const s = q.trim().toLowerCase();
  if (!s) return '';
  const inds = indicators.filter((i) => (i.name + ' ' + i.category + ' ' + i.blurb).toLowerCase().includes(s));
  const provs = provinces.filter((p) => (p.name + ' ' + p.capital + ' ' + p.island).toLowerCase().includes(s));
  if (!inds.length && !provs.length) return `<p class="empty">No match for \u201c${esc(q)}\u201d. Try a shorter word.</p>`;
  return `<ul class="results">${inds.map((i) => `<li><a href="#/indicator/${i.slug}">${esc(i.name)}</a> <span>${esc(i.latest)} \u00b7 ${esc(i.period)}</span></li>`).join('')}${provs.map((p) => `<li><a href="#/province/${p.slug}">${esc(p.name)}</a> <span>Province \u00b7 pop. ${fmt(p.population)} M</span></li>`).join('')}</ul>`;
}

export function indicatorsPage() {
  return `<h1>Headline indicators</h1><p class="lede">Ten series that describe the nation, each tracked from 2015 to 2024. Open one for its chart, full data table, definition and source.</p>
<div class="cards">${indicators.map(card).join('')}</div>
<section class="panel"><h2>At a glance, 2024</h2><div class="table-wrap"><table><thead><tr><th>Indicator</th><th>Latest</th><th>Period</th><th>2015</th><th>Change since 2015</th></tr></thead><tbody>
${indicators.map((i) => { const d = i.values[i.values.length - 1] - i.values[0]; return `<tr><td><a href="#/indicator/${i.slug}">${esc(i.name)}</a></td><td><strong>${esc(i.latest)}</strong></td><td>${esc(i.period)}</td><td>${fmt(i.values[0])} ${esc(i.unit)}</td><td>${d >= 0 ? '+' : ''}${fmt(d)} ${esc(i.unit)}</td></tr>`; }).join('')}
</tbody></table></div></section>`;
}

export function indicatorPage(ind) {
  const first = ind.values[0], last = ind.values[ind.values.length - 1];
  const change = last - first;
  const rows = YEARS.map((yr, i) => `<tr><td>${yr}</td><td>${fmt(ind.values[i])}</td><td>${i ? fmt(ind.values[i] - ind.values[i - 1]) : '\u2014'}</td></tr>`).join('');
  const others = indicators.filter((i) => i.slug !== ind.slug).slice(0, 3);
  return `<p><a href="#/indicators">\u2190 All indicators</a></p>
<h1>${esc(ind.name)}</h1><p class="lede">${esc(ind.blurb)}</p>
<div class="stat-strip"><div><span>Latest</span><strong>${esc(ind.latest)}</strong><small>${esc(ind.period)}</small></div><div><span>2015</span><strong>${fmt(first)} ${esc(ind.unit)}</strong><small>Start of series</small></div><div><span>Change 2015\u201324</span><strong>${change >= 0 ? '+' : ''}${fmt(change)} ${esc(ind.unit)}</strong><small>Over the decade</small></div><div><span>Peak in series</span><strong>${fmt(Math.max(...ind.values))} ${esc(ind.unit)}</strong><small>${YEARS[ind.values.indexOf(Math.max(...ind.values))]}</small></div></div>
<section class="panel"><h2>2015\u20132024</h2>${lineChart(ind)}</section>
<div class="cols"><section class="panel"><h2>What it means</h2><p>${esc(ind.insight)}</p><h3>Definition</h3><p>${esc(ind.definition)}</p><h3>Source</h3><p>${esc(ind.source)}</p></section>
<section class="panel"><h2>Data table</h2><div class="table-wrap"><table><thead><tr><th>Year</th><th>${esc(ind.unit)}</th><th>Year change</th></tr></thead><tbody>${rows}</tbody></table></div><p class="note">Values are the published annual figures, rounded to the precision shown; small revisions by the source agency are not retro-fitted here.</p></section></div>
<h2 class="sec">Keep exploring</h2><div class="cards">${others.map(card).join('')}</div>`;
}

export function provincesPage(sortKey = 'population', dir = -1, filter = '') {
  const rows = provinces.filter((p) => (p.name + p.capital + p.island).toLowerCase().includes(filter.toLowerCase()))
    .slice().sort((a, b) => (typeof a[sortKey] === 'string' ? String(a[sortKey]).localeCompare(String(b[sortKey])) : a[sortKey] - b[sortKey]) * dir);
  const head = (k, label) => `<th><button class="th-sort" data-sort="${k}">${label}${sortKey === k ? (dir === 1 ? ' \u2191' : ' \u2193') : ''}</button></th>`;
  const top = provinces.slice().sort((a, b) => b.population - a.population).slice(0, 10).map((p) => ({ label: p.name, v: p.population }));
  return `<h1>Provinces</h1><p class="lede">Twenty of Indonesia\u2019s 38 provinces, profiled. Population is the 2024 mid-year estimate in millions; poverty is September 2024; HDI is 2024.</p>
<form id="prov-filter" class="search"><label class="sr" for="pq">Filter provinces</label><input id="pq" type="search" placeholder="Filter by name, capital or island\u2026" value="${esc(filter)}" autocomplete="off"></form>
<section class="panel"><h2>Ten most populous</h2>${barChart(top, 'M')}</section>
<div class="table-wrap panel"><table><thead><tr>${head('name', 'Province')}${head('population', 'Population (M)')}${head('density', 'Density /km\u00b2')}${head('poverty', 'Poverty %')}${head('hdi', 'HDI')}<th>Island group</th></tr></thead><tbody>
${rows.map((p) => `<tr><td><a href="#/province/${p.slug}">${esc(p.name)}</a></td><td>${fmt(p.population)}</td><td>${fmt(p.density, 0)}</td><td>${fmt(p.poverty)}</td><td>${fmt(p.hdi)}</td><td>${esc(p.island)}</td></tr>`).join('') || '<tr><td colspan="6">No province matches that filter.</td></tr>'}
</tbody></table></div><p class="note">Click a column heading to sort. Jakarta\u2019s density (about 15,900 people per km\u00b2) dwarfs every other province; Papua is the emptiest at about 14 per km\u00b2.</p>`;
}

export function provincePage(p) {
  const nat = { poverty: 8.57, hdi: 74.20 };
  const vs = (v, n, invert) => { const d = v - n; const good = invert ? d < 0 : d > 0; return `<span class="${good ? 'good' : 'bad'}">${d >= 0 ? '+' : ''}${fmt(d)} vs national</span>`; };
  const peers = provinces.filter((x) => x.island === p.island && x.slug !== p.slug).slice(0, 3);
  return `<p><a href="#/provinces">\u2190 All provinces</a></p>
<h1>${esc(p.name)}</h1><p class="lede">Capital ${esc(p.capital)} \u00b7 ${esc(p.island)} \u00b7 ${fmt(p.area, 0)} km\u00b2</p>
<div class="stat-strip"><div><span>Population</span><strong>${fmt(p.population)} M</strong><small>Mid-2024 estimate</small></div><div><span>Density</span><strong>${fmt(p.density, 0)} /km\u00b2</strong><small>People per square kilometre</small></div><div><span>Poverty rate</span><strong>${fmt(p.poverty)}%</strong><small>Sep 2024 \u00b7 ${vs(p.poverty, nat.poverty, true)}</small></div><div><span>Human development</span><strong>${fmt(p.hdi)}</strong><small>2024 \u00b7 ${vs(p.hdi, nat.hdi, false)}</small></div></div>
<section class="panel"><h2>Reading ${esc(p.name)}</h2><p>${esc(p.name)} is home to ${fmt(p.population)} million people \u2014 ${fmt((p.population / 281.6) * 100, 1)}% of the national population \u2014 at a density of ${fmt(p.density, 0)} people per km\u00b2. Its poverty rate of ${fmt(p.poverty)}% sits ${p.poverty <= nat.poverty ? 'below' : 'above'} the national ${fmt(nat.poverty)}%, and its HDI of ${fmt(p.hdi)} is ${p.hdi >= nat.hdi ? 'at or above' : 'below'} the national ${fmt(nat.hdi)}.</p>
<p><a class="btn" href="#/compare/${p.slug}">Compare ${esc(p.name)} with another province</a></p></section>
${peers.length ? `<h2 class="sec">Neighbours in ${esc(p.island)}</h2><div class="cards">${peers.map((x) => `<a class="card" href="#/province/${x.slug}"><span class="card-cat">${esc(x.island)}</span><span class="card-name">${esc(x.name)}</span><span class="card-latest">${fmt(x.population)} M</span><span class="card-period">Capital ${esc(x.capital)}</span></a>`).join('')}</div>` : ''}`;
}

export function comparePage(a, b) {
  const sel = (id, cur) => `<select id="${id}">${provinces.map((p) => `<option value="${p.slug}"${p.slug === cur.slug ? ' selected' : ''}>${esc(p.name)}</option>`).join('')}</select>`;
  const metrics = [
    ['Population (millions)', 'population', ' M', 2], ['Density (per km\u00b2)', 'density', '', 0],
    ['Poverty rate (%)', 'poverty', '%', 2], ['Human Development Index', 'hdi', '', 2], ['Land area (km\u00b2)', 'area', '', 0],
  ];
  const rows = metrics.map(([label, k, suf, d]) => {
    const max = Math.max(a[k], b[k]) || 1;
    return `<div class="cmp-row"><span class="cmp-label">${label}</span><div class="cmp-bars"><div class="cmp-bar a" style="width:${(a[k] / max) * 100}%"></div><div class="cmp-bar b" style="width:${(b[k] / max) * 100}%"></div></div><span class="cmp-vals"><strong>${fmt(a[k], d)}${suf}</strong> vs <strong>${fmt(b[k], d)}${suf}</strong></span></div>`;
  }).join('');
  return `<h1>Compare provinces</h1><p class="lede">Two provinces, five measures, one screen. Pick a pair:</p>
<form id="cmp-form" class="cmp-pick"><label>First ${sel('cmp-a', a)}</label><label>Second ${sel('cmp-b', b)}</label><button type="submit">Compare</button></form>
<section class="panel"><h2><span class="dot-a"></span>${esc(a.name)} <span class="vs">vs</span> <span class="dot-b"></span>${esc(b.name)}</h2>${rows}
<p class="note">Bars are scaled to the larger of the two values in each row, so compare lengths within a row, not across rows. Figures: population mid-2024, poverty September 2024, HDI 2024.</p></section>`;
}

export function aboutPage() {
  return `<h1>About, methods &amp; sources</h1><p class="lede">How this site\u2019s numbers are produced, and where they come from.</p>
<div class="cols"><section class="panel"><h2>Sources</h2><ul>
<li><strong>Statistics Indonesia (BPS)</strong> \u2014 population estimates and the 2020 census; national accounts; the consumer price index; Susenas (poverty, Gini); Sakernas (jobs); the Human Development Index; foreign trade statistics.</li>
<li><strong>Bank Indonesia</strong> \u2014 average exchange rates used in dollar conversions, and the inflation target band.</li></ul>
<h2>Rounding</h2><p>Figures are shown at the precision BPS headlines them: rates to two decimals, population to one decimal of a million. Decade changes are computed from the rounded series, so a hand-check against unrounded BPS tables can differ in the last digit.</p></section>
<section class="panel"><h2>Definitions that matter</h2><ul>
<li><strong>Poverty</strong> is expenditure-based: per-capita monthly spending below a basic-needs line (about Rp 595,242 in September 2024).</li>
<li><strong>Unemployment</strong> is the open unemployment rate (TPT) from the August Sakernas; it excludes discouraged workers, and says nothing about informality \u2014 about 58% of jobs.</li>
<li><strong>Gini</strong> here measures expenditure, not income, and so reads lower than income Ginis quoted for many countries.</li>
<li><strong>HDI</strong> uses the BPS scale (0\u2013100); the UNDP\u2019s 0\u20131 index for Indonesia (about 0.73) is a different publication of a similar idea.</li></ul>
<h2>Honest caveats</h2><p>Provincial figures cover the 20 provinces profiled, not all 38; the four Papuan provinces created in 2022 still publish shorter series. This is an independent showcase, not an official release: for legal or academic citation, go to BPS directly.</p></section></div>`;
}

export function missing() {
  return `<h1>Not found</h1><p>There is nothing at this address. <a href="#/">Return to the overview</a>.</p>`;
}
