import Logo from './Logo/Logo';
import { ButtonArrow } from './Sections';
import { contactEmail } from './Contact/contactEmail';
import { site } from '../content/site';
import { href } from '../paths';

export function QuoteLink({ children = 'Bezpłatna wycena', service, placement, className = 'button', label }) {
    return <a className={className} href={href('/#formularz')} aria-label={label}
        data-event={service ? 'service_select' : 'cta_click'} data-label={service ?? placement}>{children}</a>;
}

const navItems = [['Realizacje', 'portfolio'], ['Oferta', 'skills'], ['Proces', 'proces']];

function Header() {
    return (
        <header className="site-header">
            <div className="shell header-inner">
                <a className="logo-link" href={href()} aria-label="Abramowicz.dev, strona główna"><Logo /></a>
                <button className="menu-toggle" type="button" aria-label="Otwórz menu" aria-expanded="false" aria-controls="main-menu" hidden>
                    <span className="menu-icon" aria-hidden="true"><span /></span>
                </button>
                <nav className="main-nav" id="main-menu" aria-label="Nawigacja główna">
                    <div className="nav-content">
                        <ul>
                            {navItems.map(([label, id]) => <li key={id}>
                                <a href={href(`/#${id}`)}>
                                    <span className="nav-link-label">{label}</span>
                                    <ButtonArrow />
                                </a>
                            </li>)}
                        </ul>
                        <QuoteLink placement="header" className="button nav-quote">Bezpłatna wycena <ButtonArrow /></QuoteLink>
                    </div>
                </nav>
            </div>
        </header>
    );
}

export function ContactLinks() {
    return <ul className="contact-links">
        <li><a href={`mailto:${contactEmail}`} data-event="email_click">{contactEmail}</a></li>
        <li><a href={site.phoneHref} data-event="phone_click">{site.phone}</a></li>
    </ul>;
}

export function ConsentControls() {
    return <section id="analityka" className="consent-controls" data-consent-controls hidden>
        <h3>Ustawienia analityki</h3>
        <p>Opcjonalna analityka pomaga mi sprawdzić, które treści i odnośniki przydają się odwiedzającym. Możesz zmienić wybór w dowolnym momencie.</p>
        <div className="button-row">
            <button className="button" type="button" data-consent="yes">Zezwól na analitykę</button>
            <button className="button button--secondary" type="button" data-consent="no">Odmów lub wycofaj zgodę</button>
        </div>
        <p className="consent-status" data-consent-status role="status" />
    </section>;
}

function Footer() {
    return (
        <footer className="site-footer">
            <div className="shell">
                <div className="footer-grid">
                    <div className="footer-brand">
                        <a className="logo-link" href={href()} aria-label="Abramowicz.dev, strona główna"><Logo /></a>
                        <ContactLinks />
                    </div>
                    <nav aria-label="Nawigacja w stopce">
                        <ul className="footer-links">{navItems.map(([label, id]) => <li key={id}><a href={href(`/#${id}`)}>{label}</a></li>)}</ul>
                    </nav>
                </div>
                <div className="footer-bottom">
                    <small>© {new Date().getFullYear()} {site.name}</small>
                    <nav aria-label="Informacje w stopce"><ul className="footer-links">
                        <li><a href={site.linkedin}>LinkedIn</a></li>
                        <li><a href={site.github}>GitHub</a></li>
                        <li><a href={href('/#analityka')} data-analytics-settings hidden>Ustawienia analityki</a></li>
                    </ul></nav>
                </div>
            </div>
        </footer>
    );
}

export function SiteLayout({ page, children }) {
    return <>
        <a className="skip-link" href="#tresc">Przejdź do treści</a>
        <Header />
        <main id="tresc" tabIndex={-1} data-page={page.path}>{children}</main>
        <Footer />
    </>;
}
