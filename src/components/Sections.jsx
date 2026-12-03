import { href } from '../paths';

export function SectionIntro({ title, children, id }) {
    return <header className="section-intro" data-enter="up">
        <h2 id={id}>{title}</h2>
        {children && <p className="section-intro__description">{children}</p>}
    </header>;
}

export function Portrait({ priority = false, sizes = '(min-width: 820px) 420px, 90vw' }) {
    return <img src={href('img/portfolio-portrait.webp')} srcSet={`${href('img/portfolio-portrait-420.webp')} 420w, ${href('img/portfolio-portrait.webp')} 840w`}
        sizes={sizes} width={840} height={1120} alt="Przemysław Abramowicz"
        loading={priority ? 'eager' : 'lazy'} fetchPriority={priority ? 'high' : undefined} decoding="async" />;
}

export function FaqList({ items, initialCount = items.length }) {
    const renderQuestion = ([question, answer, highlight]) => <details className="disclosure faq-item" key={question}>
        <summary>{question}</summary>
        <div className="faq-body"><p>{highlight && <strong className="faq-highlight">{highlight}</strong>}{answer}</p></div>
    </details>;
    return <div className="faq-list">
        {items.slice(0, initialCount).map(renderQuestion)}
        {items.length > initialCount && <details className="disclosure faq-more">
            <summary>Pozostałe pytania</summary>
            <div className="faq-body">{items.slice(initialCount).map(renderQuestion)}</div>
        </details>}
    </div>;
}

export function ButtonArrow({ down = false }) {
    return <svg className={down ? 'button-arrow button-arrow--down' : 'button-arrow'} viewBox="0 0 24 24"
        width="14" height="16" fill="none" stroke="currentColor" strokeWidth="2.5"
        strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
        <path d={down ? 'M12 3v18m-6-6 6 6 6-6' : 'M3 12h18m-6-6 6 6-6 6'} />
    </svg>;
}
