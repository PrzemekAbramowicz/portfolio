import { fields, formEndpoint } from './formConfig';

function Field({ field }) {
    const { name, label, hint, rows, wide, ...props } = field;
    const inputId = `contact-${name}`;
    const common = { ...props, id: inputId, name };
    return <div className={`form-field${wide ? ' form-field--wide' : ''}`}>
        <label htmlFor={inputId}>{label} <span>({hint})</span></label>
        {rows ? <textarea {...common} rows={rows} /> : <input {...common} />}
        <p className="field-error" id={`${inputId}-error`} hidden />
    </div>;
}

function SuccessDialog() {
    return <dialog className="form-success" data-form-success data-lenis-prevent aria-labelledby="form-success-title" aria-describedby="form-success-description">
        <span className="form-success__icon" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="m5 12 4 4L19 6" />
            </svg>
        </span>
        <h2 id="form-success-title">Dziękuję za wiadomość!</h2>
        <p id="form-success-description">Odezwę się na podany adres e-mail.</p>
        <form method="dialog"><button className="button" type="submit">Super, dziękuję!</button></form>
    </dialog>;
}

export default function ProjectForm({ dataNotice }) {
    return <div className="form-panel" id="formularz" tabIndex={-1}>
        <h2 id="form-title">Zapytaj o wycenę</h2>
        <form data-contact-form action={formEndpoint} method="post" encType="multipart/form-data" aria-labelledby="form-title" aria-describedby="form-privacy">
            <fieldset>
                <legend className="visually-hidden">Dane kontaktowe i informacje o projekcie</legend>
                <div hidden><label htmlFor="contact-check">Zostaw to pole puste</label><input id="contact-check" name="_gotcha" tabIndex={-1} autoComplete="off" /></div>
                <div className="form-fields">{fields.map(field => <Field field={field} key={field.name} />)}</div>
                <div className="form-privacy">{dataNotice}</div>
                <button className="button form-submit" type="submit">
                    <span data-submit-label>Wyślij wiadomość</span>
                    <svg className="form-submit__arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <path d="M5 12h14m-6-6 6 6-6 6" />
                    </svg>
                    <span className="form-submit__spinner" aria-hidden="true" />
                </button>
            </fieldset>
            <p className="form-feedback" data-form-status role="status" aria-atomic="true" />
        </form>
        <SuccessDialog />
    </div>;
}
