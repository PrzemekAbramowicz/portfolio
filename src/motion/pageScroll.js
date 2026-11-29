import Lenis from 'lenis';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import 'lenis/dist/lenis.css';

gsap.registerPlugin(ScrollTrigger);

export function mountPageScroll() {
    const media = gsap.matchMedia();

    media.add('(prefers-reduced-motion: no-preference)', () => {
        const lenis = new Lenis({
            autoRaf: true,
            lerp: .11,
            wheelMultiplier: .66,
            allowNestedScroll: true,
            virtualScroll: () => document.body.style.overflow !== 'hidden',
            prevent: element => element.matches('.swal2-container'),
        });

        const unsubscribe = lenis.on('scroll', ScrollTrigger.update);
        const stopMomentum = () => {
            if (lenis.isScrolling === 'smooth') {
                lenis.scrollTo(window.scrollY, { immediate: true });
            }
        };

        window.addEventListener('pointerdown', stopMomentum, { passive: true });
        window.addEventListener('keydown', stopMomentum);

        return () => {
            window.removeEventListener('pointerdown', stopMomentum);
            window.removeEventListener('keydown', stopMomentum);
            unsubscribe();
            lenis.destroy();
        };
    });

    return () => media.revert();
}
