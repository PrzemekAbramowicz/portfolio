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

export function mountPortfolioMotion(list) {
    const showcase = list.querySelector('.portfolio__showcase');
    const stage = showcase?.querySelector('.portfolio__showcase-stage');
    const slides = stage ? [...stage.querySelectorAll('.portfolio__item--featured')] : [];
    const media = gsap.matchMedia(list);
    let timeline;

    media.add({ desktop: desktopQuery, mobile: mobileQuery, motion: motionQuery }, ({ conditions }) => {
        const { desktop, mobile, motion } = conditions;
        if (!motion) return;

        if (desktop) {
            if (!stage) return;

            timeline = createPinnedShowcase(showcase, stage, slides);
            return () => {
                timeline = undefined;
                showcase.classList.remove('portfolio__showcase--cinematic');
                slides.forEach(slide => { slide.inert = false; });
            };
        }

        const cards = mobile ? [...list.querySelectorAll('.portfolio__item')] : slides;
        const scrollTiming = mobile
            ? { start: 'top 68%', toggleActions: 'play none none reverse' }
            : { start: 'top 96%', end: 'top 56%', scrub: true };

        cards.forEach((card, index) => {
            const frame = card.querySelector('.portfolio__frame');
            const direction = index % 2 === 0 ? -1 : 1;
            gsap.fromTo(frame,
                { xPercent: (mobile ? 16 : 12) * direction, y: mobile ? 30 : 22, rotationY: -18 * direction, rotationZ: 4 * direction, scale: .88, opacity: mobile ? .46 : .57 },
                {
                    xPercent: 0, y: 0, rotationY: 0, rotationZ: 0, scale: 1, opacity: 1,
                    force3D: false,
                    duration: .72,
                    ease: mobile ? 'power2.out' : 'power1.out',
                    scrollTrigger: {
                        trigger: card.querySelector('.portfolio__visual'),
                        ...scrollTiming,
                    },
                });
        });
    });

    return {
        goToProject(index) {
            const trigger = timeline?.scrollTrigger;
            if (!trigger) return;
            const label = index === 0 ? 'first-project' : 'second-project';
            window.scrollTo({ top: trigger.labelToScroll(label), behavior: 'smooth' });
        },
        destroy() { media.revert(); },
    };
}
