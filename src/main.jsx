import './App.scss';
import { initAnalytics, track } from './browser/analytics';
import { initFaq } from './browser/faq';

initAnalytics();

const nav = document.querySelector('#main-menu');
const menu = document.querySelector('.menu-toggle');
const desktop = window.matchMedia('(min-width: 820px)');
const form = document.querySelector('[data-contact-form]');
const privacy = document.querySelector('[data-privacy]');
const faq = document.querySelector('.faq-list');
let scrollTo;

if (faq) initFaq(faq);

function updateMenu(open = false) {
    menu.setAttribute('aria-expanded', String(open));
    nav.hidden = !desktop.matches && !open;
    menu.hidden = desktop.matches;
}

menu.parentElement.dataset.menuReady = '';
updateMenu();

const header = nav.closest('header');
const sectionLinks = [...nav.querySelectorAll('a')]
    .map(link => ({ link, section: document.getElementById(link.hash.slice(1))?.closest('main > section') }))
    .filter(item => item.section);
let currentLink;
let navigationFrame;

function updateActiveSection() {
    navigationFrame = undefined;
    header.classList.toggle('is-scrolled', window.scrollY > 20);
    const readingLine = Math.min(window.innerHeight - 1, Math.max(140, header.getBoundingClientRect().bottom + 30));
    const visibleLink = sectionLinks.find(({ section }) => {
        const { top, bottom } = section.getBoundingClientRect();
        return top <= readingLine && bottom > readingLine;
    })?.link;

    if (visibleLink === currentLink) return;
    currentLink?.removeAttribute('aria-current');
    visibleLink?.setAttribute('aria-current', 'location');
    currentLink = visibleLink;
}

function queueActiveSection() {
    navigationFrame ??= requestAnimationFrame(updateActiveSection);
}

updateActiveSection();
window.addEventListener('scroll', queueActiveSection, { passive: true });
window.addEventListener('resize', queueActiveSection);
window.addEventListener('pageshow', queueActiveSection);
const navigationLayout = new ResizeObserver(queueActiveSection);
navigationLayout.observe(header);
navigationLayout.observe(document.querySelector('main'));

desktop.addEventListener('change', () => {
    const focusedInNav = nav.contains(document.activeElement);
    const focusedOnToggle = document.activeElement === menu;
    updateMenu();
    if (!desktop.matches && focusedInNav) menu.focus({ preventScroll: true });
    if (desktop.matches && focusedOnToggle) nav.querySelector('a').focus({ preventScroll: true });
});
menu.addEventListener('click', () => updateMenu(menu.getAttribute('aria-expanded') === 'false'));
document.addEventListener('keydown', event => {
    if (event.key !== 'Escape' || menu.getAttribute('aria-expanded') !== 'true') return;
    updateMenu();
    menu.focus({ preventScroll: true });
});
document.addEventListener('click', event => {
    const link = event.target.closest('a');
    if (!link) return;
    if (link.dataset.event) track(link.dataset.event, link.dataset.label);
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey ||
        link.origin !== location.origin || link.pathname !== location.pathname || !link.hash || link.target || link.hasAttribute('download')) return;
    const target = document.getElementById(link.hash.slice(1));
    if (!target) return;
    if (nav.contains(link) && !desktop.matches) updateMenu();
    if (privacy?.contains(target)) privacy.open = true;
    target.tabIndex = -1;
    target.focus({ preventScroll: true });
    if (scrollTo?.(target)) {
        event.preventDefault();
        if (location.hash !== link.hash) history.pushState(null, '', link.hash);
    }
});

const projectGrid = document.querySelector('[data-project-grid]');
if (projectGrid) {
    const filters = [...projectGrid.querySelectorAll('[data-filter]')];
    const cards = [...projectGrid.querySelectorAll('[data-category]')];
    const showcase = projectGrid.querySelector('.portfolio__showcase');
    projectGrid.querySelector('[data-project-toolbar]').hidden = false;
    filters.forEach(filter => filter.addEventListener('click', () => {
        if (filter.getAttribute('aria-pressed') === 'true') return;
        projectGrid.dispatchEvent(new Event('projects-filtering', { bubbles: true }));
        filters.forEach(button => button.setAttribute('aria-pressed', String(button === filter)));
        cards.forEach(card => { card.hidden = filter.dataset.filter !== 'all' && filter.dataset.filter !== card.dataset.category; });
        if (showcase) showcase.hidden = !showcase.querySelector('[data-category]:not([hidden])');
        projectGrid.dispatchEvent(new Event('projects-filtered', { bubbles: true }));
        projectGrid.querySelector('[data-project-count]').textContent = `Liczba widocznych realizacji: ${cards.filter(card => !card.hidden).length}.`;
    }));
}

if (form) import('./browser/contact.js').then(({ initContact }) => initContact(form), () => {
    // The form still has its native action and required fields.
});

if (document.querySelector('[data-enter]')) {
    const motion = window.matchMedia('(prefers-reduced-motion: no-preference)');
    const enableMotion = () => import('./browser/motion.js').then(({ initMotion }) => { scrollTo = initMotion(); }).catch(() => {
        // Keep the static page readable if motion cannot load.
    }).finally(() => document.documentElement.classList.remove('motion-pending'));
    if (motion.matches) enableMotion();
    else motion.addEventListener('change', enableMotion, { once: true });
}
