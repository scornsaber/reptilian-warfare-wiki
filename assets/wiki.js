document.documentElement.classList.add('js');

const menuButton = document.getElementById('menu-toggle');
const sidebar = document.getElementById('sidebar');
const mobile = window.matchMedia('(max-width: 800px)');
function updateMenu() {
  menuButton.hidden = !mobile.matches;
  if (!mobile.matches) {
    sidebar.classList.remove('open');
    menuButton.setAttribute('aria-expanded', 'false');
  }
}
updateMenu();
mobile.addEventListener('change', updateMenu);
menuButton.addEventListener('click', () => {
  const opened = sidebar.classList.toggle('open');
  menuButton.setAttribute('aria-expanded', String(opened));
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && sidebar.classList.contains('open')) {
    sidebar.classList.remove('open');
    menuButton.setAttribute('aria-expanded', 'false');
    menuButton.focus();
  }
});

const input = document.getElementById('wiki-search');
const results = document.getElementById('search-results');
const status = document.getElementById('search-status');
let guides;
let guideRequest;
function getGuides() {
  if (!guideRequest) {
    guideRequest = fetch('assets/search-index.json').then(response => {
      if (!response.ok) throw new Error('Search unavailable');
      return response.json();
    }).then(data => { guides = data; }).catch(error => {
      guideRequest = undefined;
      throw error;
    });
  }
  return guideRequest;
}
input.addEventListener('input', async () => {
  const query = input.value.trim().toLowerCase();
  results.replaceChildren();
  results.hidden = !query;
  status.textContent = '';
  if (!query) return;
  try {
    if (!guides) await getGuides();
    if (query !== input.value.trim().toLowerCase()) return;
    const terms = query.split(/\s+/);
    const matches = guides.filter(guide => terms.every(term =>
      `${guide.title} ${guide.category} ${guide.text}`.toLowerCase().includes(term)
    )).sort((a, b) => Number(b.title.toLowerCase().includes(query)) - Number(a.title.toLowerCase().includes(query))).slice(0, 12);
    results.replaceChildren();
    for (const guide of matches) {
      const anchor = document.createElement('a');
      anchor.href = guide.url;
      const category = document.createElement('small');
      category.textContent = guide.category;
      anchor.append(category, document.createTextNode(guide.title));
      results.append(anchor);
    }
    status.textContent = `${matches.length} guides found.`;
    if (!matches.length) {
      const empty = document.createElement('p');
      empty.textContent = 'No matching guides. Try a species or ability name.';
      results.append(empty);
    }
  } catch {
    const message = document.createElement('p');
    message.textContent = 'Search is unavailable. Use the sections below.';
    results.append(message);
  }
});
