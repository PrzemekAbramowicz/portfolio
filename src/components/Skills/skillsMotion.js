import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

export function mountSkillsMotion(section) {
    const media = gsap.matchMedia(section);
    media.add({
        motion: '(prefers-reduced-motion: no-preference)',
        columns: '(min-width: 620px)',
        wide: '(min-width: 1120px)',
    }, ({ conditions }) => {
        if (!conditions.motion) return;
        const columns = conditions.wide ? 4 : conditions.columns ? 2 : 1;
        const entrances = new Map();

        section.querySelectorAll('.service-card').forEach((card, index) => {
            if (card.contains(document.activeElement) || card.getBoundingClientRect().bottom <= 0) return;
            const copy = card.querySelectorAll('.service-mark, h3, p, .text-link');
            const delay = (index % columns) * .11;
            const timeline = gsap.timeline({ paused: true, defaults: { ease: 'power3.out' } })
                .fromTo(card, { opacity: 0, y: 36, scale: .97, rotationX: 8, transformPerspective: 900 },
                    { opacity: 1, y: 0, scale: 1, rotationX: 0, duration: .9, clearProps: 'opacity,transform' }, delay)
                .fromTo(copy, { opacity: 0, y: 12 },
                    { opacity: 1, y: 0, duration: .48, stagger: .06, clearProps: 'opacity,transform' }, delay + .2);

            ScrollTrigger.create({
                animation: timeline, trigger: card, start: 'top 88%', end: 'bottom 24%',
                toggleActions: 'play complete none none', once: true,
                onLeave: () => timeline.progress(1),
            });
            entrances.set(card, timeline);
        });

        const showFocused = event => entrances.get(event.target.closest('.service-card'))?.progress(1);
        section.addEventListener('focusin', showFocused);
        return () => section.removeEventListener('focusin', showFocused);
    });
}
