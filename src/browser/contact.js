import { validateContactField } from '../components/Contact/validation';
import { track } from './analytics';

const errorMessages = {
    403: 'Serwer odrzucił wysyłkę z tego adresu strony. Odśwież stronę lub napisz na kontakt@abramowicz.dev.',
    413: 'Wiadomość jest za duża. Skróć opis i spróbuj ponownie.',
    422: 'Sprawdź zaznaczone pola i spróbuj ponownie. Możesz też napisać e-mailem.',
    429: 'Zbyt wiele prób wysyłki. Poczekaj chwilę lub napisz bezpośrednio e-mailem.',
    502: 'Serwer poczty nie potwierdził wysyłki. Spróbuj ponownie lub napisz na kontakt@abramowicz.dev.',
    503: 'Formularz jest chwilowo niedostępny. Napisz bezpośrednio e-mailem.',
};

export function initContact(form) {
    const fieldset = form.querySelector('fieldset');
    const fields = [...form.querySelectorAll('.form-field :is(input, textarea)')];
    const button = form.querySelector('button[type="submit"]');
    const buttonLabel = button.querySelector('[data-submit-label]');
    const defaultButtonLabel = buttonLabel.textContent;
    const confirmation = form.closest('.form-panel').querySelector('[data-form-success]');
    const feedback = form.querySelector('[data-form-status]');
    form.noValidate = true;
    confirmation.addEventListener('close', () => button.focus({ preventScroll: true }));

    const setFeedback = (state, message) => {
        feedback.dataset.state = state;
        feedback.textContent = message;
    };

    const setError = (field, message = validateContactField(field)) => {
        const note = document.getElementById(`${field.id}-error`);
        note.textContent = message;
        note.hidden = !message;
        if (message) {
            field.setAttribute('aria-invalid', 'true');
            field.setAttribute('aria-describedby', note.id);
        } else {
            field.removeAttribute('aria-invalid');
            field.removeAttribute('aria-describedby');
        }
        return Boolean(message);
    };

    form.addEventListener('input', () => track('form_start'), { once: true });
    fields.forEach(field => {
        field.addEventListener('blur', () => {
            if (field.value || field.hasAttribute('aria-invalid')) setError(field);
        });
        field.addEventListener('input', () => {
            if (field.hasAttribute('aria-invalid')) setError(field);
            if (feedback.dataset.state === 'success') setFeedback('idle', '');
        });
    });

    form.addEventListener('submit', async event => {
        event.preventDefault();
        if (fieldset.disabled) return;
        setFeedback('idle', '');
        const invalid = fields.filter(field => setError(field));
        if (invalid.length) {
            setFeedback('error', 'Uzupełnij lub popraw wskazane pola.');
            invalid[0].focus();
            return;
        }

        const data = new FormData(form);
        for (const [name, value] of data) data.set(name, value.trim());
        if (data.get('_gotcha')) {
            setFeedback('error', 'Nie udało się wysłać zapytania. Napisz bezpośrednio e-mailem.');
            return;
        }

        fieldset.disabled = true;
        buttonLabel.textContent = 'Wysyłanie…';
        setFeedback('sending', 'Wysyłam zapytanie.');
        const controller = new AbortController();
        const timeout = setTimeout(() => controller.abort(), 20000);
        let invalidServerField;
        let sent = false;
        try {
            const response = await fetch(form.action, { method: 'POST', body: data, headers: { Accept: 'application/json' }, signal: controller.signal });
            const result = await response.json().catch(() => null);
            const accepted = response.ok && !response.redirected && result?.ok === true;
            if (!accepted) {
                const invalidFields = result?.fields;
                if ([400, 422].includes(response.status) && Array.isArray(invalidFields) && invalidFields.length) {
                    fields.filter(field => invalidFields.includes(field.name)).forEach(field => {
                        setError(field, 'Sprawdź wartość tego pola.');
                        invalidServerField ??= field;
                    });
                }
                setFeedback('error', errorMessages[invalidServerField ? 422 : response.status] ?? 'Nie udało się potwierdzić wysyłki. Spróbuj ponownie lub napisz bezpośrednio e-mailem.');
                return;
            }

            form.reset();
            sent = true;
            track('form_submit_success');
        } catch (error) {
            setFeedback('error', error.name === 'AbortError'
                ? 'Nie otrzymałem potwierdzenia wysyłki. Wiadomość mogła dotrzeć. Poczekaj chwilę lub skontaktuj się e-mailem.'
                : 'Sprawdź połączenie i spróbuj ponownie lub napisz bezpośrednio e-mailem.');
        } finally {
            clearTimeout(timeout);
            fieldset.disabled = false;
            buttonLabel.textContent = defaultButtonLabel;
            if (sent && typeof confirmation.showModal === 'function') {
                setFeedback('idle', '');
                confirmation.showModal();
            } else if (sent) {
                setFeedback('success', 'Dziękuję. Twoje zapytanie zostało przyjęte. Odpowiem na podany adres e-mail.');
                button.focus({ preventScroll: true });
            } else if (invalidServerField) invalidServerField.focus();
            else if (document.activeElement === document.body) button.focus({ preventScroll: true });
        }
    });
}
