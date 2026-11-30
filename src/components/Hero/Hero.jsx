import { site } from '../../content/site';
import { ButtonArrow, Portrait } from '../Sections';
import { QuoteLink } from '../SiteLayout';

export default function Hero() {
    return <section className="hero" aria-labelledby="hero-title">
        <div className="hero__wrapper">
            <div className="hero__content" data-enter="hero">
                <p className="hero__pretitle">{site.name} <span>{site.jobTitle}</span></p>
                <h1 id="hero-title" className="hero__title">Strony, które <em>robią wrażenie.</em></h1>
                <p className="hero__subtitle">Projektuję strony firmowe i sklepy internetowe. Mogę też odświeżyć Twoją obecną stronę albo przejąć jej obsługę techniczną.</p>
                <div className="hero__actions">
                    <QuoteLink placement="home_hero">Omówmy projekt <ButtonArrow /></QuoteLink>
                    <a className="button button--secondary" href="#portfolio" data-event="cta_click" data-label="home_hero_projects">Zobacz realizacje <ButtonArrow down /></a>
                </div>
            </div>
            <div className="hero__visual" data-enter="hero-visual" data-tilt>
                <div className="hero__scene">
                    <span className="hero__orbit hero__orbit--back" aria-hidden="true" />
                    <span className="hero__orbit hero__orbit--front" aria-hidden="true" />
                    <figure className="hero__portrait"><Portrait priority sizes="(min-width: 1200px) 380px, (min-width: 861px) 28vw, 60vw" /></figure>
                    <span className="hero__flare" aria-hidden="true" />
                </div>
            </div>
            <div className="hero__footer">
                <p>Warszawa · współpraca zdalna</p>
                <div className="hero__socials">
                    <a className="hero__social--github" href={site.github} target="_blank" rel="noopener noreferrer" aria-label="GitHub (nowa karta)" />
                    <a className="hero__social--linkedin" href={site.linkedin} target="_blank" rel="noopener noreferrer" aria-label="LinkedIn (nowa karta)" />
                </div>
            </div>
        </div>
    </section>;
}
