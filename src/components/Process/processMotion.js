import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const wideStage = '(min-width: 960px) and (min-height: 760px)';
const motionAllowed = '(prefers-reduced-motion: no-preference)';

function getStepLayers(item) {
    return {
        item,
        number: item.querySelector('.process__number'),
        pulse: item.querySelector('.process__pulse'),
        beam: item.querySelector('.process__beam'),
        card: item.querySelector('.process__card'),
        copy: item.querySelectorAll('h3, p'),
        sheen: item.querySelector('.process__sheen'),
    };
}

function revealStep(timeline, step, incomingBeam, axis, position = 0) {
    const offset = position + (incomingBeam ? .22 : 0);

    if (incomingBeam) {
        timeline.to(incomingBeam, { [axis]: 1, duration: .62, ease: 'power2.inOut' }, position);
    }

    timeline
        .to(step.number, { scale: 1, opacity: 1, duration: .62, ease: 'back.out(1.15)' }, offset)
        .to(step.pulse, { opacity: .85, duration: .16, ease: 'power2.out' }, offset)
        .to(step.pulse, { scale: 1.75, opacity: 0, duration: .72, ease: 'power2.out' }, offset + .16)
        .to(step.card, { y: 0, rotateX: 0, rotateY: 0, scale: 1, opacity: 1, duration: .88, ease: 'power2.inOut' }, offset + .07)
        .to(step.copy, { y: 0, opacity: 1, duration: .52, stagger: .08, ease: 'power2.out' }, offset + .25)
        .to(step.sheen, { opacity: .85, duration: .18 }, offset + .18)
        .to(step.sheen, { xPercent: 110, duration: .88, ease: 'power2.inOut' }, offset + .18)
        .to(step.sheen, { opacity: 0, duration: .32 }, offset + .7);
}

function finishRevealAtEnd(trigger) {
    if (trigger.progress < 1) return;

    // A fast scroll can reach the end before the scrub tween catches up.
    trigger.getTween()?.progress(1);
    trigger.animation.totalProgress(1);
}

function revealInView(step, incomingBeam) {
    const timeline = gsap.timeline({ paused: true });
    revealStep(timeline, step, incomingBeam, 'scaleY');
    ScrollTrigger.create({
        animation: timeline,
        trigger: step.item,
        start: incomingBeam ? () => `top ${Math.round(Math.min(window.innerHeight * .72, 600))}px` : 'top 96%',
        end: incomingBeam ? () => `top ${Math.round(Math.min(window.innerHeight * .5, 390))}px` : 'top 56%',
        scrub: .38,
        once: true,
        refreshPriority: -1,
        onUpdate: finishRevealAtEnd,
    });
}

function pinProcess(section, stage, steps) {
    revealInView(steps[0]);

    const timeline = gsap.timeline({ paused: true });
    steps.slice(1).forEach((step, index) => {
        revealStep(timeline, step, steps[index].beam, 'scaleX', .08 + index * 2.1);
    });

    const spotlight = stage.querySelector('.process__spotlight');
    timeline.to(spotlight, { xPercent: 100, duration: timeline.duration(), ease: 'none' }, 0);
    // Keep the completed scene pinned for a final stretch of scrolling.
    timeline.to({}, { duration: 1.55 });

    ScrollTrigger.create({
        id: 'process-sequence',
        animation: timeline,
        trigger: section,
        start: 'top 88px',
        end: () => `+=${gsap.utils.clamp(1950, 2600, Math.round(window.innerHeight * 2.5))}`,
        pin: stage,
        scrub: .55,
        anticipatePin: 1,
        refreshPriority: -1,
        onUpdate: finishRevealAtEnd,
    });
}

export function mountProcessMotion(section) {
    const stage = section.querySelector('.process__stage');
    const steps = [...stage.querySelectorAll('.process__step')].map(getStepLayers);
    const media = gsap.matchMedia(section);

    media.add({ wide: wideStage, motion: motionAllowed }, ({ conditions }) => {
        const { wide, motion } = conditions;
        if (!motion) return;

        const axis = wide ? 'scaleX' : 'scaleY';
        gsap.set(steps.map(step => step.number), { scale: .83, opacity: .37 });
        gsap.set(steps.map(step => step.pulse), { scale: .76 });
        gsap.set(steps.map(step => step.beam).filter(Boolean), { [axis]: 0, opacity: 1 });
        gsap.set(steps.map(step => step.card), {
            opacity: 0, y: 34, rotateX: -21, rotateY: wide ? -12 : 0, scale: .94,
            transformPerspective: 780, transformOrigin: 'center top',
        });
        gsap.set(steps.flatMap(step => [...step.copy]), { opacity: 0, y: 12 });
        gsap.set(steps.map(step => step.sheen), { xPercent: -110 });

        if (wide) {
            pinProcess(section, stage, steps);
            return;
        }

        steps.forEach((step, index) => revealInView(step, steps[index - 1]?.beam));
    });

    return () => media.revert();
}
