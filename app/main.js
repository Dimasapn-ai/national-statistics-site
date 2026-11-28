// Nusantara in Numbers: hash routing and interactivity.
//   #/                    overview      #/indicator/<slug>   one indicator
//   #/indicators          all series    #/provinces        province table (sortable, filterable)
//   #/province/<slug>     one province  #/compare[/<slug>]  compare two provinces
//   #/about               methods & sources
// window.__shotReady flips true once a page is on screen, for screenshot tooling.

import { indicators, provinces } from './data.js';
import { home, searchResults, indicatorsPage, indicatorPage, provincesPage, provincePage, comparePage, aboutPage, missing } from './views.js';

const app = document.getElementById('app');
let provState = { sort: 'population', dir: -1, filter: '' };

function wire() {
  const q = document.getElementById('q');
  const form = document.getElementById('search-form');
  if (form) {
    const run = () => { document.getElementById('search-results').innerHTML = searchResults(q.value); };
    q.addEventListener('input', run);
    form.addEventListener('submit', (e) => { e.preventDefault(); run(); });
  }
  const pq = document.getElementById('pq');
  if (pq) pq.addEventListener('input', () => {
    provState.filter = pq.value;
    const pos = pq.selectionStart;
    app.innerHTML = provincesPage(provState.sort, provState.dir, provState.filter);
    wire();
    const again = document.getElementById('pq');
    again.focus(); again.setSelectionRange(pos, pos);
  });
  document.querySelectorAll('.th-sort').forEach((b) => b.addEventListener('click', () => {
    const k = b.dataset.sort;
    if (provState.sort === k) provState.dir *= -1; else { provState.sort = k; provState.dir = k === 'name' ? 1 : -1; }
    app.innerHTML = provincesPage(provState.sort, provState.dir, provState.filter);
    wire();
  }));
  const cmp = document.getElementById('cmp-form');
  if (cmp) cmp.addEventListener('submit', (e) => {
    e.preventDefault();
    location.hash = `#/compare/${document.getElementById('cmp-a').value}/${document.getElementById('cmp-b').value}`;
  });
}

function render() {
  window.__shotReady = false;
  const hash = location.hash || '#/';
  let m;
  if ((m = hash.match(/^#\/indicator\/([^/?]+)/))) {
    const ind = indicators.find((i) => i.slug === decodeURIComponent(m[1]));
    document.title = `${ind ? ind.name : 'Not found'} | Nusantara in Numbers`;
    app.innerHTML = ind ? indicatorPage(ind) : missing();
  } else if ((m = hash.match(/^#\/province\/([^/?]+)/))) {
    const p = provinces.find((x) => x.slug === decodeURIComponent(m[1]));
    document.title = `${p ? p.name : 'Not found'} | Nusantara in Numbers`;
    app.innerHTML = p ? provincePage(p) : missing();
  } else if ((m = hash.match(/^#\/compare(?:\/([^/?]+))?(?:\/([^/?]+))?/))) {
    const a = provinces.find((x) => x.slug === m[1]) || provinces.find((x) => x.slug === 'west-java');
    const b = provinces.find((x) => x.slug === m[2]) || provinces.find((x) => x.slug === 'bali');
    document.title = 'Compare provinces | Nusantara in Numbers';
    app.innerHTML = comparePage(a, b);
  } else if (hash.startsWith('#/indicators')) {
    document.title = 'Indicators | Nusantara in Numbers'; app.innerHTML = indicatorsPage();
  } else if (hash.startsWith('#/provinces')) {
    document.title = 'Provinces | Nusantara in Numbers';
    app.innerHTML = provincesPage(provState.sort, provState.dir, provState.filter);
  } else if (hash.startsWith('#/about')) {
    document.title = 'About & sources | Nusantara in Numbers'; app.innerHTML = aboutPage();
  } else if (hash === '#/' || hash === '#' || hash === '') {
    document.title = 'Nusantara in Numbers — Indonesia National Statistics'; app.innerHTML = home();
  } else {
    document.title = 'Not found | Nusantara in Numbers'; app.innerHTML = missing();
  }
  wire();
  window.scrollTo(0, 0);
  window.__shotReady = true;
}

window.addEventListener('hashchange', render);
render();
