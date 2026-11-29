import { useEffect, useRef } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faHtml5, faLaravel, faPhp, faSass, faWordpress } from '@fortawesome/free-brands-svg-icons';
import { faBagShopping, faCartShopping, faGlobe, faLayerGroup, faSnowflake } from '@fortawesome/free-solid-svg-icons';

const services = [
    { name: 'Strony firmowe', icon: faGlobe, description: 'Wizytówki i landing page’e, które jasno przedstawiają Twoją ofertę i prowadzą klienta do kontaktu.' },
    { name: 'Sklepy internetowe', icon: faCartShopping, description: 'Responsywne widoki produktów, kategorii i koszyka, po których klienci wygodnie się poruszają.' },
    { name: 'Aplikacje webowe', icon: faLayerGroup, description: 'Interaktywne interfejsy, od formularzy po panele z danymi i narzędzia używane na co dzień.' },
];

const technologyGroups = [
    {
        id: 'frontend',
        label: 'Frontend',
        technologies: [
            { name: 'React', image: 'react.svg', color: '#7de7ff' },
            { name: 'JavaScript', image: 'js.svg', color: '#f4d76a' },
            { name: 'HTML i CSS', icon: faHtml5, color: '#ffad84' },
            { name: 'Sass', icon: faSass, color: '#f1a0ca' },
            { name: 'Tailwind CSS', image: 'tailwindcss-icon.svg', color: '#6ae3d1' },
            { name: 'Alpine.js', image: 'alpinejs.svg', color: '#a4c8ef' },
        ],
    },
    {
        id: 'cms',
        label: 'CMS i e-commerce',
        technologies: [
            { name: 'Winter CMS', icon: faSnowflake, color: '#8ecbf4' },
            { name: 'WordPress', icon: faWordpress, color: '#8ecbf4' },
            { name: 'WooCommerce', icon: faBagShopping, color: '#d6acff' },
        ],
    },
    {
        id: 'backend',
        label: 'Backend',
        technologies: [
            { name: 'PHP', icon: faPhp, color: '#bebdff' },
            { name: 'Laravel', icon: faLaravel, color: '#ff9289' },
            { name: 'Node.js', image: 'node-js.svg', color: '#a9db8b' },
            { name: 'Express', image: 'express-original.svg', color: '#d4baff', lightIcon: true },
        ],
    },
];

const Skills = () => {
    const sectionRef = useRef(null);

    useEffect(() => {
        const section = sectionRef.current;
        let cancelled = false;
        let dispose;

        import('./skillsMotion').then(({ mountSkillsMotion }) => {
            if (!cancelled) dispose = mountSkillsMotion(section);
        }, () => {
            // Cards stay visible if the animation chunk fails to load.
        });

        return () => {
            cancelled = true;
            dispose?.();
        };
    }, []);

    return (
        <section className='skills' id='skills' aria-labelledby='skills-title' ref={sectionRef}>
            <div className='skills__wrapper container'>
                <header className='section-heading' data-reveal>
                    <div>
                        <p className='section-label'>Oferta</p>
                        <h2 id='skills-title'>W czym mogę <em>pomóc?</em></h2>
                    </div>
                    <p>Mogę zbudować nowy frontend albo dołączyć do projektu, który już rozwijasz.</p>
                </header>
                <ul className='skills__services'>
                    {services.map(({ name, icon, description }) => (
                        <li className='skills__service' key={name}>
                            <span className='skills__icon' aria-hidden='true'><FontAwesomeIcon icon={icon} /></span>
                            <h3>{name}</h3>
                            <p>{description}</p>
                        </li>
                    ))}
                </ul>
                <section className='skills__stack' id='technologie' aria-labelledby='technologies-title'>
                    <h3 id='technologies-title' data-reveal>Technologie</h3>
                    <div className='skills__groups'>
                        {technologyGroups.map(({ id, label, technologies }) => (
                            <div className={`skills__group skills__group--${id}`} key={id}>
                                <h4 id={`technology-${id}`}>{label}</h4>
                                <ul aria-labelledby={`technology-${id}`}>
                                    {technologies.map(({ name, icon, image, color, lightIcon }) => (
                                        <li className='skills__technology' key={name} style={{ '--technology-color': color }}>
                                            <span className={`skills__technology-icon${lightIcon ? ' skills__technology-icon--light' : ''}`} aria-hidden='true'>
                                                {image ? <img src={`${import.meta.env.BASE_URL}img/${image}`} alt='' width='28' height='28' loading='lazy' /> : <FontAwesomeIcon icon={icon} />}
                                            </span>
                                            <span>{name}</span>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        ))}
                    </div>
                </section>
            </div>
        </section>
    );
};

export default Skills;
