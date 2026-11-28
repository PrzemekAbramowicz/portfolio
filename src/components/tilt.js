const tiltMotion = '(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)';

export const tiltHandlers = {
    onPointerMove(event) {
        if (event.pointerType === 'touch' || !window.matchMedia(tiltMotion).matches) return;
        const surface = event.currentTarget;
        const { left, top, width, height } = surface.getBoundingClientRect();
        const horizontal = ((event.clientX - left) / width - .5) * 2;
        const vertical = ((event.clientY - top) / height - .5) * 2;

        surface.style.setProperty('--tilt-x', `${vertical * -6}deg`);
        surface.style.setProperty('--tilt-y', `${horizontal * 8}deg`);
    },
    onPointerLeave({ currentTarget }) {
        currentTarget.style.removeProperty('--tilt-x');
        currentTarget.style.removeProperty('--tilt-y');
    },
};
