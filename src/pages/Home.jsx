import { services } from '../content/services';
import { homeFaq } from '../content/site';
import { ButtonArrow, FaqList, SectionIntro } from '../components/Sections';
import { QuoteLink } from '../components/SiteLayout';
import Hero from '../components/Hero/Hero';
import Portfolio from '../components/Portfolio/Portfolio';
import Process from '../components/Process/Process';
import { Contact } from './Information';

function Services() {
    const agency = services.at(-1);
    return <section className="section services-section" id="skills" aria-labelledby="services-title" data-services><div className="shell">
        <SectionIntro title={<>W czym mogę <em>pomóc?</em></>} id="services-title" />
        <ul className="service-list" role="list">
            {services.slice(0, -1).map(service => <li className="service-card" key={service.slug}>
                <span className={`service-mark service-mark--${service.slug}`} aria-hidden="true"><i /></span>
                <h3>{service.label}</h3>
                <p>{service.summary}</p>
                <QuoteLink service={service.slug} className="text-link" label={`Zapytaj o wycenę · ${service.label}`}>Zapytaj o wycenę <ButtonArrow /></QuoteLink>
            </li>)}
        </ul>
        <div className="agency-offer" data-enter="up">
            <div><h3>{agency.label}</h3><p>{agency.summary}</p></div>
            <QuoteLink service={agency.slug} className="text-link">Porozmawiajmy o współpracy <ButtonArrow /></QuoteLink>
        </div>
    </div></section>;
}

export default function Home() {
    return <>
        <Hero />
        <Portfolio />
        <Services />
        <Process />
        <section className="section faq-section" id="faq" aria-labelledby="faq-title"><div className="shell faq-grid">
            <SectionIntro title={<>Najczęstsze <em>pytania.</em></>} id="faq-title" />
            <div data-enter="up"><FaqList items={homeFaq} initialCount={4} /></div>
        </div></section>
        <Contact />
    </>;
}
