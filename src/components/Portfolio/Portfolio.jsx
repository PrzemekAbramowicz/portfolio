import { useState } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faArrowUpRightFromSquare } from '@fortawesome/free-solid-svg-icons';
import { faGithub } from '@fortawesome/free-brands-svg-icons';
import { tiltHandlers } from '../tilt';
import { projects, projectCategories } from './projects';

const orderedProjects = [...projects.filter(project => project.featured), ...projects.filter(project => !project.featured)];

const Portfolio = () => {
    const [activeCategory, setActiveCategory] = useState('all');
    const visibleProjects = orderedProjects.filter(project => activeCategory === 'all' || project.category === activeCategory);

    return (
        <section className='portfolio' id='portfolio' aria-labelledby='portfolio-title'>
            <div className='portfolio__wrapper container'>
                <header className='section-heading' data-reveal>
                    <div>
                        <p className='section-label'>Portfolio</p>
                        <h2 id='portfolio-title'>Wybrane <em>realizacje.</em></h2>
                    </div>
                    <p>Strony i sklepy tworzone dla klientów oraz moje własne aplikacje. Zobacz podglądy i otwórz działające projekty.</p>
                </header>
                <div className='portfolio__toolbar'>
                    <div className='portfolio__filters' role='group' aria-label='Filtruj projekty'>
                        {projectCategories.map(category => {
                            const count = category.id === 'all'
                                ? projects.length
                                : projects.filter(project => project.category === category.id).length;

                            return (
                                <button key={category.id} type='button' className='portfolio__filter' aria-pressed={activeCategory === category.id} aria-controls='portfolio-projects' onClick={() => setActiveCategory(category.id)}>
                                    {category.label}<span aria-hidden='true'>{count}</span>
                                </button>
                            );
                        })}
                    </div>
                    <span className='portfolio__status' role='status'>Liczba projektów: {visibleProjects.length}</span>
                </div>
                <div className='portfolio__list' id='portfolio-projects'>
                    {visibleProjects.map(project => {
                        const { id, name, category, imgSrc, description, type, accent, featured, live, github } = project;
                        const href = live || github;
                        const visual = (
                            <div className='portfolio__scene'>
                                <div className='portfolio__frame'>
                                    <span className='portfolio__chrome' aria-hidden='true'><i /><i /><i /></span>
                                    <img className='portfolio__img' src={`${import.meta.env.BASE_URL}${imgSrc}`} alt='' loading='lazy' decoding='async' />
                                </div>
                            </div>
                        );

                        return (
                            <article className={`portfolio__item${featured ? ' portfolio__item--featured' : ''}`} key={id} data-reveal='depth' style={{ '--project-tint': accent }}>
                                {href ? (
                                    <a className='portfolio__visual' href={href} target='_blank' rel='noopener noreferrer' aria-label={`${live ? 'Otwórz stronę' : 'Otwórz kod projektu'} ${name} (nowa karta)`} {...tiltHandlers}>
                                        {visual}
                                    </a>
                                ) : <div className='portfolio__visual'>{visual}</div>}
                                <div className='portfolio__info'>
                                    <p className='portfolio__type'>{type || (category === 'client' ? 'Projekt klienta' : 'Projekt własny')}</p>
                                    <h3 className='portfolio__name'>{name}</h3>
                                    {description && <p className='portfolio__description'>{description}</p>}
                                    {(live || github) && (
                                        <div className='portfolio__links'>
                                            {live && <a className='portfolio__live' href={live} target='_blank' rel='noopener noreferrer' aria-label={`Zobacz projekt ${name} na żywo (nowa karta)`}>Zobacz na żywo <FontAwesomeIcon icon={faArrowUpRightFromSquare} /></a>}
                                            {github && <a href={github} target='_blank' rel='noopener noreferrer' aria-label={`Kod projektu ${name} na GitHub (nowa karta)`}><FontAwesomeIcon icon={faGithub} /> GitHub</a>}
                                        </div>
                                    )}
                                </div>
                            </article>
                        );
                    })}
                </div>
            </div>
        </section>
    );
};

export default Portfolio;
