import { useEffect, useRef } from 'react';

const steps = [
    {
        title: 'Rozmowa i wycena',
        description: 'Rozmawiamy o Twoim pomyśle i o tym, co chcesz osiągnąć. Ustalamy zakres prac, a po rozmowie dostajesz wycenę i proponowany termin.',
    },
    {
        title: 'Makieta i uwagi',
        description: 'Omawiamy Twój gotowy projekt graficzny lub makietę, którą przygotuję. Dopracowujemy układ i wygląd ekranów, zanim przejdę do realizacji.',
    },
    {
        title: 'Realizacja i testy',
        description: 'Buduję projekt i wysyłam Ci link do wersji testowej. Możesz wypróbować ją na swoich urządzeniach i zgłosić uwagi przed publikacją.',
    },
    {
        title: 'Wdrożenie i odbiór',
        description: 'Po Twojej akceptacji uruchamiam projekt. Przekazuję Ci potrzebne dostępy i pokazuję, jak samodzielnie go obsługiwać.',
    },
];

const Process = () => {
    const sectionRef = useRef(null);

    useEffect(() => {
        const section = sectionRef.current;
        let cancelled = false;
        let dispose;

        import('./processMotion').then(({ mountProcessMotion }) => {
            if (!cancelled) dispose = mountProcessMotion(section);
        }, () => {
            // The process stays readable if the animation chunk fails to load.
        });

        return () => {
            cancelled = true;
            dispose?.();
        };
    }, []);

    return (
        <section className='process' id='proces' aria-labelledby='process-title' ref={sectionRef}>
            <div className='process__stage container'>
                <span className='process__spotlight' aria-hidden='true' />
                <header className='section-heading' data-reveal>
                    <h2 id='process-title'>Jak wygląda <em>współpraca?</em></h2>
                    <p>Wspólnie ustalamy, co ma powstać i jak ma wyglądać. Przed publikacją dostajesz działającą wersję do sprawdzenia.</p>
                </header>
                <ol className='process__steps' role='list'>
                    {steps.map(({ title, description }, index) => (
                        <li className='process__step' key={title}>
                            <span className='process__marker' aria-hidden='true'>
                                <span className='process__pulse' />
                                <span className='process__number'>{index + 1}</span>
                            </span>
                            {index < steps.length - 1 && (
                                <span className='process__connector' aria-hidden='true'>
                                    <span className='process__beam' />
                                </span>
                            )}
                            <div className='process__card'>
                                <span className='process__sheen' aria-hidden='true' />
                                <h3>{title}</h3>
                                <p>{description}</p>
                            </div>
                        </li>
                    ))}
                </ol>
                <div className='process__action'>
                    <a className='button button--primary' href='#contact'>Opowiedz mi o projekcie</a>
                </div>
            </div>
        </section>
    );
};

export default Process;
