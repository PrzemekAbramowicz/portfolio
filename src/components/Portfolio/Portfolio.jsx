import { useEffect, useRef, useState } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faArrowUpRightFromSquare } from '@fortawesome/free-solid-svg-icons';
import { faGithub } from '@fortawesome/free-brands-svg-icons';
import { tiltHandlers } from '../tilt';
import { projects, projectCategories } from './projects';

const orderedProjects = [...projects.filter(project => project.featured), ...projects.filter(project => !project.featured)];
const showcaseImageSizes = '(max-width: 620px) 85vw, (max-width: 1023px) 43vw, (max-height: 719px) 43vw, (max-width: 1540px) 70vw, 1080px';

const renderProject = ({ id, name, category, imgSrc, imgSrc2x, imgWidth, imgHeight, description, type, accent, featured, live, github }) => {
    const href = live || github;
    const imageUrl = `${import.meta.env.BASE_URL}${imgSrc}`;
    const imageSources = imgSrc2x ? `${imageUrl} ${imgWidth}w, ${import.meta.env.BASE_URL}${imgSrc2x} ${imgWidth * 2}w` : undefined;
    const imageProps = {
        src: imageUrl,
        srcSet: imageSources,
        sizes: imgSrc2x ? showcaseImageSizes : undefined,
        width: imgWidth,
        height: imgHeight,
        alt: '',
        loading: 'lazy',
        decoding: 'async',
    };
    const visual = (
        <div className='portfolio__scene'>
            <div className='portfolio__frame'>
                <span className='portfolio__chrome' aria-hidden='true'><i /><i /><i /></span>
                <div className='portfolio__screen'>
                    <img className='portfolio__screen-fill' {...imageProps} aria-hidden='true' />
                    <img className='portfolio__img' {...imageProps} />
                </div>
            </div>
        </div>
    );

    return (
        <article className={`portfolio__item${featured ? ' portfolio__item--featured' : ''}`} key={id} id={`project-${id}`}
            data-reveal='depth' style={{ '--project-tint': accent }} {...(featured ? {} : tiltHandlers)}>
            {href ? (
                <a className='portfolio__visual' href={href} target='_blank' rel='noopener noreferrer'
                    aria-label={`${live ? 'Otwórz stronę' : 'Otwórz kod projektu'} ${name} (nowa karta)`} {...(featured ? tiltHandlers : {})}>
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
};

const Portfolio = () => {
    const [activeCategory, setActiveCategory] = useState('all');
    const projectListRef = useRef(null);
    const portfolioMotion = useRef(null);
    const visibleProjects = orderedProjects.filter(project => activeCategory === 'all' || project.category === activeCategory);
    const featuredProjects = visibleProjects.filter(project => project.featured);
    const showPairedProjects = featuredProjects.length === 2;
    const gridProjects = showPairedProjects ? visibleProjects.filter(project => !project.featured) : visibleProjects;

    useEffect(() => {
        const list = projectListRef.current;
        if (!list) return;

        let cancelled = false;
        import('./showcaseMotion').then(({ mountPortfolioMotion }) => {
            if (!cancelled) portfolioMotion.current = mountPortfolioMotion(list);
        }, () => {
            // Keep the default project grid if the animation chunk fails to load.
        });

        return () => {
            cancelled = true;
            portfolioMotion.current?.destroy();
            portfolioMotion.current = null;
        };
    }, [activeCategory]);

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
                <div className='portfolio__list' id='portfolio-projects' ref={projectListRef}>
                    {showPairedProjects && (
                        <div className='portfolio__showcase'>
                            <div className='portfolio__showcase-stage'>
                                <div className='portfolio__showcase-deck'>
                                    {featuredProjects.map(renderProject)}
                                    <span className='portfolio__showcase-wipe' aria-hidden='true' />
                                </div>
                                <div className='portfolio__showcase-controls'>
                                    <div className='portfolio__showcase-buttons' role='group' aria-label='Wybierz wyróżniony projekt'>
                                        {featuredProjects.map((project, index) => (
                                            <button className='portfolio__showcase-button' type='button' key={project.id} aria-controls={`project-${project.id}`}
                                                onClick={() => portfolioMotion.current?.goToProject(index)}>{project.name}</button>
                                        ))}
                                    </div>
                                    <span className='portfolio__showcase-track' aria-hidden='true'>
                                        <span className='portfolio__showcase-progress' />
                                    </span>
                                </div>
                            </div>
                        </div>
                    )}
                    {gridProjects.map(renderProject)}
                </div>
            </div>
        </section>
    );
};

export default Portfolio;
