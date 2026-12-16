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
function filterProjects() {
  const query = find('[type=search]').value.trim().toLowerCase();
  const category = find('select').value;
  const tools = all('.checks :checked').map(box => box.value);
  const featured = form.hidden || find('#featured').checked;
  let count = 0;
  for (const card of cards) {
    const tags = [...card.querySelectorAll('.tags span')].map(tag => tag.textContent);
    card.hidden = (featured && card.dataset.featured !== 'true') ||
      (category && category !== card.dataset.category) ||
      !tools.every(tool => tags.includes(tool)) ||
      !card.textContent.toLowerCase().includes(query);
    if (!card.hidden) count++;
  }
  find('output').textContent = count ? count + ' of ' + cards.length + ' projects' : 'No matches. Try clearing the filters.';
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
