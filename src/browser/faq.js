export function initFaq(list) {
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

    list.querySelectorAll('details').forEach(details => {
        const summary = details.firstElementChild;
        const body = summary.nextElementSibling;
        let animation;

        summary.addEventListener('click', event => {
            if (event.defaultPrevented || (reducedMotion.matches && !animation)) return;
            event.preventDefault();

            const opening = !details.open || details.hasAttribute('data-closing');
            const currentHeight = details.getBoundingClientRect().height;
            animation?.cancel();
            if (opening) details.open = true;
            details.toggleAttribute('data-closing', !opening);

            const border = details.offsetHeight - details.clientHeight;
            const finalHeight = summary.offsetHeight + border + (opening ? body.offsetHeight : 0);
            details.classList.add('is-animating');
            animation = details.animate([{ height: `${currentHeight}px` }, { height: `${finalHeight}px` }], {
                duration: reducedMotion.matches ? 0 : 340,
                easing: 'cubic-bezier(.25, .7, .25, 1)',
            });
            animation.onfinish = () => {
                details.open = opening;
                details.removeAttribute('data-closing');
                details.classList.remove('is-animating');
                animation = undefined;
                details.dispatchEvent(new Event('faq-layout', { bubbles: true }));
            };
        });
    });
}
