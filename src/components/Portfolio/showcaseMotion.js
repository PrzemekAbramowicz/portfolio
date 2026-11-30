import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const desktopQuery = '(min-width: 1024px) and (min-height: 720px)';
const mobileQuery = '(width < 1024px)';
const motionQuery = '(prefers-reduced-motion: no-preference)';
const openPanel = 'polygon(0% 0%, 100% 0%, 100% 100%, -20% 100%)';
const closedPanel = 'polygon(100% 0%, 100% 0%, 100% 100%, 100% 100%)';

function getLayers(slide) {
    return {
        title: slide.querySelector('.portfolio__name'),
        frame: slide.querySelector('.portfolio__frame'),
        copy: slide.querySelectorAll('.portfolio__type, .portfolio__description, .portfolio__links'),
    };
}

function revealProject(timeline, { title, frame, copy }, position, direction) {
    timeline
        .fromTo(frame,
            { xPercent: 22 * direction, yPercent: 12, scale: 1.42, rotationY: -24 * direction, rotationZ: 7 * direction },
            { xPercent: 0, yPercent: 0, scale: 1, rotationY: 0, rotationZ: 0, duration: .98, ease: 'power3.out' },
            position)
        .fromTo([title, ...copy],
            { y: 10 },
            { y: 0, duration: .28, stagger: .025, ease: 'power2.out' },
            position);
}

function createPinnedShowcase(root, stage, slides) {
    const wipe = root.querySelector('.portfolio__showcase-wipe');
    const progress = root.querySelector('.portfolio__showcase-progress');
    const buttons = [...root.querySelectorAll('.portfolio__showcase-button')];
    const [first, second] = slides.map(getLayers);
    let active = -1;

    const showSlide = index => {
        if (index === active) return;
        const previousSlide = slides[active];
        if (previousSlide?.contains(document.activeElement)) {
            buttons[index].focus({ preventScroll: true });
        }
        active = index;
        slides.forEach((slide, slideIndex) => {
            slide.inert = slideIndex !== index;
            buttons[slideIndex].setAttribute('aria-pressed', String(slideIndex === index));
        });
    };

    root.classList.add('portfolio__showcase--cinematic');
    showSlide(0);
    gsap.set(slides[1], { clipPath: closedPanel });

    const cut = 1.2;
    const switchAt = cut + .48;
    const timeline = gsap.timeline({
        defaults: { ease: 'none', force3D: false },
        onUpdate() { showSlide(this.time() >= switchAt ? 1 : 0); },
        scrollTrigger: {
            trigger: stage,
            start: 'top 92px',
            end: () => `+=${Math.round(window.innerHeight * 1.48)}`,
            pin: true,
            scrub: .5,
            anticipatePin: 1,
            refreshPriority: 2,
        },
    });

    revealProject(timeline, first, 0, 1);
    timeline
        .addLabel('first-project', .95)
        .to(first.frame, { xPercent: -24, scale: 1.24, rotationY: 16, rotationZ: -4, duration: .84, ease: 'power2.inOut' }, cut)
        .to(first.title, { x: -20, opacity: .2, duration: .55 }, cut + .12)
        .to(slides[1], { clipPath: openPanel, duration: .9, ease: 'power2.inOut' }, cut)
        .fromTo(wipe, { xPercent: 36 }, { xPercent: -43, duration: .9, ease: 'power2.inOut' }, cut)
        .to(wipe, { opacity: 1, duration: .2 }, cut + .16)
        .to(wipe, { opacity: 0, duration: .24 }, cut + .55);
    revealProject(timeline, second, cut + .12, -1);
    timeline
        .addLabel('second-project', 2.28)
        .fromTo(progress, { scaleX: 0 }, { scaleX: 1, duration: 2.7 }, 0);

    return timeline;
}

export function mountPortfolioMotion(list, scrollTo) {
    const showcase = list.querySelector('.portfolio__showcase');
    const stage = showcase?.querySelector('.portfolio__showcase-stage');
    const slides = stage ? [...stage.querySelectorAll('.portfolio__item--featured')] : [];
    const media = gsap.matchMedia(list);

    media.add({ desktop: desktopQuery, mobile: mobileQuery, motion: motionQuery }, ({ conditions }) => {
        const { desktop, mobile, motion } = conditions;
        if (!motion) return;

        const pinned = desktop && stage && !showcase.hidden && slides.length === 2 && slides.every(slide => !slide.hidden);
        const timeline = pinned ? createPinnedShowcase(showcase, stage, slides) : undefined;
        const buttons = pinned ? [...showcase.querySelectorAll('.portfolio__showcase-button')] : [];
        const chooseProject = event => {
            const index = buttons.indexOf(event.currentTarget);
            const label = index === 0 ? 'first-project' : 'second-project';
            const top = timeline.scrollTrigger.labelToScroll(label);
            if (!scrollTo(top)) window.scrollTo({ top, behavior: 'smooth' });
        };
        buttons.forEach(button => button.addEventListener('click', chooseProject));

        const cards = [...list.querySelectorAll('.portfolio__item:not([hidden])')].filter(card => !pinned || !slides.includes(card));
        const entrances = new Map();
        cards.forEach((card, index) => {
            if (card.contains(document.activeElement) || card.getBoundingClientRect().bottom <= 0) return;
            const frame = card.querySelector('.portfolio__frame');
            const copy = card.querySelector('.portfolio__info');
            const direction = index % 2 === 0 ? -1 : 1;
            gsap.set(frame, { xPercent: (mobile ? 16 : 12) * direction, y: 25, rotationY: -18 * direction, rotationZ: 4 * direction, scale: .9, opacity: .28 });
            gsap.set(copy, { y: 16, opacity: 0 });
            const entrance = gsap.timeline({ scrollTrigger: { trigger: card, start: mobile ? 'top 84%' : 'top 92%', once: true } })
                .to(frame, { xPercent: 0, y: 0, rotationY: 0, rotationZ: 0, scale: 1, opacity: 1, duration: .76, ease: 'power3.out', clearProps: 'opacity,transform' })
                .to(copy, { y: 0, opacity: 1, duration: .46, ease: 'power2.out', clearProps: 'opacity,transform' }, .13);
            entrances.set(card, entrance);
        });

        const showFocused = event => entrances.get(event.target.closest('.portfolio__item'))?.progress(1);
        list.addEventListener('focusin', showFocused);
        return () => {
            list.removeEventListener('focusin', showFocused);
            if (!pinned) return;
            showcase.classList.remove('portfolio__showcase--cinematic');
            slides.forEach(slide => { slide.inert = false; });
            buttons.forEach(button => {
                button.removeEventListener('click', chooseProject);
                button.removeAttribute('aria-pressed');
            });
            if (buttons.includes(document.activeElement)) slides.find(slide => !slide.hidden)?.focus({ preventScroll: true });
        };
    });

    return () => media.revert();
}
