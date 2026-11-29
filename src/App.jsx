import { useEffect, useRef } from 'react';
import './App.scss';
import Contact from './components/Contact/Contact';
import Footer from './components/Footer/Footer';
import Header from './components/Header/Header';
import Hero from './components/Hero/Hero';
import Portfolio from './components/Portfolio/Portfolio';
import Skills from './components/Skills/Skills';
import Process from './components/Process/Process';

function App() {
    const mainRef = useRef(null);

    useEffect(() => {
        let cancelled = false;
        let dispose;

        import('./motion/pageScroll').then(({ mountPageScroll }) => {
            if (!cancelled) dispose = mountPageScroll();
        }, () => {
            // Keep native scrolling if the enhancement fails to load.
        });

        return () => {
            cancelled = true;
            dispose?.();
        };
    }, []);

    useEffect(() => {
        const main = mainRef.current;
        const motion = window.matchMedia('(prefers-reduced-motion: no-preference)');
        if (!('IntersectionObserver' in window)) return;

        const observer = new IntersectionObserver(entries => {
            entries.forEach(({ target, isIntersecting }) => {
                if (!isIntersecting) return;
                target.classList.add('has-entered');
                observer.unobserve(target);
            });
        }, { rootMargin: '0px 0px 2% 0px' });

        const track = () => {
            observer.disconnect();

            main.querySelectorAll('[data-reveal]:not(.has-entered)').forEach(element => {
                if (!motion.matches || element.getBoundingClientRect().bottom <= 0) {
                    element.classList.add('has-entered');
                } else {
                    observer.observe(element);
                }
            });
        };

        const changes = new MutationObserver(track);
        changes.observe(main, { childList: true, subtree: true });
        motion.addEventListener('change', track);
        track();

        return () => {
            changes.disconnect();
            observer.disconnect();
            motion.removeEventListener('change', track);
            main.querySelectorAll('.has-entered').forEach(element => element.classList.remove('has-entered'));
        };
    }, []);

    return (
        <>
            <Header />
            <main ref={mainRef}>
                <Hero />
                <Portfolio />
                <Skills />
                <Process />
                <Contact />
            </main>
            <Footer />
        </>
    );
}

export default App;
