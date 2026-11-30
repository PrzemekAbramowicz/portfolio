import { processSteps } from '../../content/site';
import { SectionIntro } from '../Sections';
import { QuoteLink } from '../SiteLayout';

export default function Process() {
    return <section className="process" id="proces" aria-labelledby="process-title" data-process>
        <div className="process__stage shell">
            <span className="process__spotlight" aria-hidden="true" />
            <SectionIntro title={<>Jak wygląda <em>współpraca?</em></>} id="process-title">
                Przed publikacją dostajesz działającą wersję strony do sprawdzenia.
            </SectionIntro>
            <ol className="process__steps" role="list">
                {processSteps.map(([title, description], index) => (
                    <li className="process__step" key={title}>
                        <span className="process__marker" aria-hidden="true">
                            <span className="process__pulse" />
                            <span className="process__number">{index + 1}</span>
                        </span>
                        {index < processSteps.length - 1 && <span className="process__connector" aria-hidden="true">
                            <span className="process__beam" />
                        </span>}
                        <div className="process__card">
                            <span className="process__sheen" aria-hidden="true" />
                            <h3>{title}</h3>
                            <p>{description}</p>
                        </div>
                    </li>
                ))}
            </ol>
            <div className="process__action">
                <QuoteLink placement="process">Opowiedz mi o projekcie</QuoteLink>
            </div>
        </div>
    </section>;
}
