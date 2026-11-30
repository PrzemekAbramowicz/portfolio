import { ConsentControls, ContactLinks, QuoteLink } from '../components/SiteLayout';
import ProjectForm from '../components/Contact/ProjectForm';
import { contactEmail } from '../components/Contact/contactEmail';
import { site } from '../content/site';
import { href } from '../paths';

export function Contact() {
    return <section className="section contact-section" id="contact" aria-labelledby="direct-contact"><div className="shell">
        <div className="contact-grid">
            <div className="contact-aside" data-enter="up">
                <h2 id="direct-contact">Porozmawiajmy <em>o projekcie.</em></h2>
                <p>Opisz, co chcesz uruchomić lub zmienić. Odezwę się w sprawie bezpłatnej wyceny.</p>
                <ContactLinks />
            </div>
            <ProjectForm dataNotice={<DataNotice />} />
        </div>
    </div></section>;
}

function DataNotice() {
    return <details className="disclosure privacy-details" data-privacy>
        <summary id="informacja-o-danych"><span>Użyję tych danych, żeby odpowiedzieć na zapytanie. <strong>Jak przetwarzam dane</strong></span></summary>
        <div className="prose">
            <p id="form-privacy">Administratorem danych jest {site.name}. W sprawie danych napisz na <a href={`mailto:${contactEmail}`} data-event="email_click">{contactEmail}</a>. Imię, e-mail i treść wiadomości podajesz dobrowolnie. Są potrzebne do wysłania zapytania. Telefon możesz podać, jeśli chcesz ułatwić kontakt.</p>
            <p>Używam danych, żeby odpowiedzieć na zapytanie i przygotować ofertę. Jeśli prosisz o ofertę przed zawarciem z Tobą umowy, podstawą jest art. 6 ust. 1 lit. b RODO. Przy pozostałych zapytaniach podstawą jest mój uzasadniony interes w obsłudze korespondencji (art. 6 ust. 1 lit. f RODO).</p>
            <p>Formularz i skrzynkę obsługuje Hostido. Korespondencję przechowuję do zakończenia sprawy, a dłużej, jeśli jest potrzebna do wykonania umowy, obowiązku prawnego lub obrony roszczeń do ich przedawnienia. W celu ograniczenia spamu zapisuję skrót IP i czas próby wysłania (art. 6 ust. 1 lit. f RODO). Wpisy starsze niż 24 godziny usuwam przy kolejnym zapisie licznika.</p>
            <p>Masz prawo do dostępu, sprostowania i usunięcia danych oraz ograniczenia ich przetwarzania. Zależnie od podstawy możesz wnieść sprzeciw lub poprosić o przeniesienie danych. Możesz też złożyć skargę do Prezesa UODO.</p>
            <ConsentControls />
        </div>
    </details>;
}

export function NotFound() {
    return <section className="section shell">
        <h1>Strona nie istnieje</h1>
        <p>Wróć na <a className="text-link" href={href('/')}>stronę główną</a>, żeby zobaczyć ofertę i realizacje.</p>
        <div className="not-found-action"><QuoteLink placement="not_found" /></div>
    </section>;
}
