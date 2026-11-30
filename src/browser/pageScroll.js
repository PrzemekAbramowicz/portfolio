import Lenis from 'lenis';
import 'lenis/dist/lenis.css';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

export function mountPageScroll() {
    let lenis;
    const media = gsap.matchMedia();
    media.add('(prefers-reduced-motion: no-preference)', () => {
        lenis = new Lenis({ autoRaf: true, lerp: .11, wheelMultiplier: .66, allowNestedScroll: true });
        const unsubscribe = lenis.on('scroll', ScrollTrigger.update);

        const stopMomentum = () => {
            if (lenis.isScrolling !== 'smooth') return;
            lenis.stop();
            lenis.start();
        };
        window.addEventListener('pointerdown', stopMomentum, { passive: true });
        window.addEventListener('keydown', stopMomentum);
        window.addEventListener('popstate', stopMomentum);

        return () => {
            window.removeEventListener('pointerdown', stopMomentum);
            window.removeEventListener('keydown', stopMomentum);
            window.removeEventListener('popstate', stopMomentum);
            unsubscribe();
            lenis.destroy();
            lenis = undefined;
        };
    });

    return target => {
        if (!lenis) return false;
        lenis.scrollTo(target, {
            duration: 1.15,
            easing: progress => (1 - Math.cos(Math.PI * progress)) / 2,
        });
        return true;
    };
}
