import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

function revealCard(card, details, delay) {
    const timeline = gsap.timeline({ paused: true, defaults: { ease: 'power3.out' } });
    timeline
        .from(card, { opacity: 0, y: 36, scale: .97, rotationX: 8, transformPerspective: 900, duration: .9 }, delay)
        .from(details, { opacity: 0, y: 12, duration: .48, stagger: .06 }, delay + .2);

    ScrollTrigger.create({
        animation: timeline,
        trigger: card,
        start: 'top 88%',
        end: 'bottom 24%',
        toggleActions: 'play complete none none',
        once: true,
        refreshPriority: -1,
        onLeave: () => timeline.progress(1),
    });
}

export function mountSkillsMotion(section) {
    const media = gsap.matchMedia(section);

    media.add({
        motion: '(prefers-reduced-motion: no-preference)',
        serviceColumns: '(width > 760px)',
        technologyColumns: '(width > 920px)',
    }, ({ conditions }) => {
        const { motion, serviceColumns, technologyColumns } = conditions;
        if (!motion) return;

        section.querySelectorAll('.skills__service').forEach((card, index) => {
            revealCard(card, card.querySelectorAll('.skills__icon, h3, p'), serviceColumns ? index * .11 : 0);
        });
        section.querySelectorAll('.skills__group').forEach((card, index) => {
            revealCard(card, card.querySelectorAll('h4, .skills__technology'), technologyColumns ? index * .13 : 0);
        });
    });

    return () => media.revert();
}
