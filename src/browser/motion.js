import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { mountPortfolioMotion } from '../components/Portfolio/showcaseMotion';
import { mountProcessMotion } from '../components/Process/processMotion';
import { mountSkillsMotion } from '../components/Skills/skillsMotion';
import { mountPageScroll } from './pageScroll';

gsap.registerPlugin(ScrollTrigger);

const move = { opacity: 1, y: 0, clearProps: 'opacity,transform' };

function reveal(element) {
    const kind = element.dataset.enter;
    const scrollTrigger = { trigger: element, start: kind.startsWith('hero') ? 'top bottom' : 'top 88%', once: true };
    const visual = kind === 'hero-visual';
    return gsap.fromTo(element, { opacity: 0, y: visual ? 34 : 22, ...(visual ? { rotationX: 9, transformPerspective: 950 } : {}) }, {
        ...move, rotationX: 0, duration: visual ? .82 : .55, ease: 'power3.out', scrollTrigger,
    });
}

export function initMotion() {
    const scrollTo = mountPageScroll();
    const portfolio = document.querySelector('[data-portfolio-list]');
    if (portfolio) {
        let unmountPortfolio = mountPortfolioMotion(portfolio, scrollTo);
        document.addEventListener('projects-filtering', () => unmountPortfolio());
        document.addEventListener('projects-filtered', () => {
            unmountPortfolio = mountPortfolioMotion(portfolio, scrollTo);
            ScrollTrigger.refresh();
        });
    }
    const services = document.querySelector('[data-services]');
    const process = document.querySelector('[data-process]');
    if (services) mountSkillsMotion(services);
    if (process) mountProcessMotion(process);

    const media = gsap.matchMedia();
    media.add('(prefers-reduced-motion: no-preference)', () => {
        const entrances = new Map();
        document.querySelectorAll('[data-enter]').forEach(element => {
            const passed = element.getBoundingClientRect().bottom <= 0;
            if (!passed && !element.contains(document.activeElement)) entrances.set(element, reveal(element));
        });

        const showFocused = event => entrances.get(event.target.closest('[data-enter]'))?.progress(1);
        const refresh = () => ScrollTrigger.refresh(true);
        document.addEventListener('focusin', showFocused);
        document.addEventListener('toggle', refresh, true);
        document.addEventListener('faq-layout', refresh);
        return () => {
            document.removeEventListener('focusin', showFocused);
            document.removeEventListener('toggle', refresh, true);
            document.removeEventListener('faq-layout', refresh);
        };
    });

    media.add('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)', () => {
        const targets = [...document.querySelectorAll('[data-tilt]')];
        const movePointer = event => {
            if (event.pointerType === 'touch') return;
            const element = event.currentTarget;
            const { left, top, width, height } = element.getBoundingClientRect();
            element.style.setProperty('--tilt-x', `${((event.clientY - top) / height - .5) * -12}deg`);
            element.style.setProperty('--tilt-y', `${((event.clientX - left) / width - .5) * 16}deg`);
        };
        const resetTilt = element => {
            element.style.removeProperty('--tilt-x');
            element.style.removeProperty('--tilt-y');
        };
        const leave = event => resetTilt(event.currentTarget);
        targets.forEach(element => {
            element.addEventListener('pointermove', movePointer);
            element.addEventListener('pointerleave', leave);
        });
        return () => targets.forEach(element => {
            element.removeEventListener('pointermove', movePointer);
            element.removeEventListener('pointerleave', leave);
            resetTilt(element);
        });
    });

    ScrollTrigger.refresh();
    document.getElementById(location.hash.slice(1))?.scrollIntoView({ behavior: 'instant' });
    return scrollTo;
}
