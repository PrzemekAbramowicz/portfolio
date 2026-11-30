const consentKey = 'abramowicz-analytics-choice';
let adapter;
let choice;

function getChoice() {
    if (choice !== undefined) return choice;
    try { return localStorage.getItem(consentKey); } catch { return null; }
}

export function track(name, label) {
    if (!adapter || getChoice() !== 'yes') return;
    const page = document.querySelector('main').dataset.page;
    try { adapter.track({ name, page, ...(label ? { label } : {}) }); } catch { /* Keep analytics failures out of navigation and form handling. */ }
}

export function initAnalytics() {
    const controls = document.querySelector('[data-consent-controls]');
    const status = controls?.querySelector('[data-consent-status]');
    const showChoice = () => {
        if (!status) return;
        status.textContent = { yes: 'Analityka jest włączona.', no: 'Analityka jest wyłączona.' }[getChoice()] ?? 'Analityka czeka na Twój wybór.';
    };

    const notify = active => {
        try { adapter?.consent?.(active); } catch { /* The consent state still applies to event collection. */ }
    };

    const applyChoice = (next, previous) => {
        choice = next;
        showChoice();
        if (next === previous) return;
        notify(next === 'yes');
    };

    window.abramowiczAnalytics = {
        register(integration) {
            if (adapter || typeof integration?.track !== 'function') return;
            adapter = integration;
            document.querySelector('[data-analytics-settings]').hidden = false;
            if (controls) {
                controls.hidden = false;
                if (location.hash === '#analityka') {
                    controls.closest('details').open = true;
                    controls.scrollIntoView();
                }
            }
            showChoice();
            if (getChoice() === 'yes') {
                notify(true);
            }
        },
    };

    controls?.addEventListener('click', event => {
        const button = event.target.closest('[data-consent]');
        if (!button) return;
        const previous = getChoice();
        const next = button.dataset.consent;
        try { localStorage.setItem(consentKey, next); } catch { /* Retain the choice for the current view. */ }
        applyChoice(next, previous);
    });

    window.addEventListener('storage', event => {
        if (event.key === consentKey) applyChoice(event.newValue, event.oldValue);
        if (event.key === null) applyChoice(null, choice);
    });
}
