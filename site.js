'use strict';
const find = selector => document.querySelector(selector);
const all = selector => [...document.querySelectorAll(selector)];

function setTheme(mode) {
  document.documentElement.classList.toggle('light', mode === 'light');
  find('#theme').setAttribute('aria-label', mode === 'light' ? 'Switch to dark mode' : 'Switch to light mode');
}
try {
  setTheme(new URLSearchParams(location.search).get('theme') || localStorage.getItem('theme'));
} catch { setTheme('dark'); }
find('#theme').onclick = () => {
  const mode = document.documentElement.classList.contains('light') ? 'dark' : 'light';
  setTheme(mode);
  try { localStorage.setItem('theme', mode); } catch { /* Private browsing */ }
  if (location.search.includes('theme=')) {
    const url = new URL(location.href);
    url.searchParams.set('theme', mode);
    history.replaceState(null, '', url);
  }
};

const menu = find('#menu');
const nav = find('nav');
function toggleMenu(open) {
  menu.setAttribute('aria-expanded', String(open));
  nav.classList.toggle('open', open);
}
menu.onclick = () => toggleMenu(!nav.classList.contains('open'));
document.addEventListener('click', event => {
  if (!menu.contains(event.target)) toggleMenu(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && nav.classList.contains('open')) {
    toggleMenu(false);
    menu.focus();
  }
});
const sections = all('main section');
function highlight() {
  let current = sections.filter(section => section.getBoundingClientRect().top <= 100).pop() || sections[0];
  if (scrollY + innerHeight >= document.documentElement.scrollHeight - 2) current = sections.at(-1);
  for (const link of nav.children) {
    if (link.hash === '#' + current.id) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  }
}
window.addEventListener('scroll', highlight, {passive:true});
window.addEventListener('resize', highlight);
highlight();

const form = find('#filters');
const cards = all('#cards article');
const expand = find('#expand');
const search = form.querySelector('[type=search]');
const categories = form.querySelector('select');
const checks = form.querySelector('.checks');
const featuredOnly = form.querySelector('#featured');
const results = form.querySelector('output');

// Project cards are the source of truth for the filter choices.
const tagsOf = card => [...card.querySelectorAll('.tags span')].map(tag => tag.textContent.trim());
const sortedUnique = values => [...new Set(values)].sort((a, b) => a.localeCompare(b));
for (const category of sortedUnique(cards.map(card => card.dataset.category))) {
  const option = document.createElement('option');
  option.value = category;
  option.textContent = category;
  categories.append(option);
}
for (const tool of sortedUnique(cards.flatMap(tagsOf))) {
  const label = document.createElement('label');
  const input = document.createElement('input');
  input.type = 'checkbox';
  input.value = tool;
  label.append(input, ' ' + tool);
  checks.append(label);
}
expand.hidden = false;
function filterProjects() {
  const query = search.value.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const category = categories.value;
  const tools = [...checks.querySelectorAll(':checked')].map(box => box.value);
  const featured = form.hidden || featuredOnly.checked;
  let count = 0;
  for (const card of cards) {
    const tags = tagsOf(card);
    const content = card.textContent.toLowerCase().replace(/\s+/g, ' ');
    card.hidden = (featured && card.dataset.featured !== 'true') ||
      (category && category !== card.dataset.category) ||
      !tools.every(tool => tags.includes(tool)) ||
      !query.every(word => content.includes(word));
    if (!card.hidden) count++;
  }
  results.textContent = count ? count + ' of ' + cards.length + ' projects' : 'No matches. Try clearing the filters.';
}
function displayProjects(expanded) {
  form.reset();
  form.hidden = !expanded;
  expand.setAttribute('aria-expanded', String(expanded));
  expand.firstChild.textContent = expanded ? 'Show featured only ' : 'View all projects ';
  find('#projectTitle').textContent = expanded ? 'All projects' : 'Featured projects';
  filterProjects();
}
expand.onclick = () => displayProjects(form.hidden);
form.oninput = filterProjects;
form.onreset = () => setTimeout(filterProjects);
form.onsubmit = event => event.preventDefault();
displayProjects(false);
