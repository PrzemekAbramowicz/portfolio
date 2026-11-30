import projectImages from '../../content/projectImages.json';
import { portfolioProjects } from '../../content/projects';
import { href } from '../../paths';
import { SectionIntro } from '../Sections';
import { projectCategories } from './projects';

const featuredProjects = portfolioProjects.filter(project => project.featured);
const showPair = featuredProjects.length === 2;
const otherProjects = showPair ? portfolioProjects.filter(project => !project.featured) : portfolioProjects;

function ProjectCard({ project }) {
    const { id, name, category, imgSrc, imgSrc2x, imgWidth, imgHeight, description, role, accent, featured, live, github } = project;
    const variants = projectImages[id];
    const [source, width, height] = variants?.at(-1) ?? [imgSrc, imgWidth, imgHeight];
    const srcSet = variants?.map(([file, imageWidth]) => `${href(file)} ${imageWidth}w`).join(', ')
        ?? (imgSrc2x ? `${href(source)} ${width}w, ${href(imgSrc2x)} ${width * 2}w` : undefined);
    const sizes = featured && showPair ? '(max-width: 620px) 85vw, (max-width: 1023px) 43vw, (max-height: 719px) 43vw, 62vw'
        : '(max-width: 620px) 85vw, (max-width: 960px) 43vw, 30vw';
    const imageProps = { src: href(source), srcSet, sizes: srcSet ? sizes : undefined, width, height, loading: 'lazy', decoding: 'async' };
    const destination = live || github;
    const Card = destination ? 'a' : 'article';
    const titleId = `project-title-${id}`;
    const linkId = `project-link-${id}`;
    const linkProps = destination ? { href: destination, 'aria-labelledby': titleId, 'aria-describedby': linkId,
        'data-event': 'project_outbound', 'data-label': id } : {};

    return <Card className={`portfolio__item${featured ? ' portfolio__item--featured' : ''}`} id={`project-${id}`}
        data-category={category} data-tilt style={{ '--project-tint': accent }} {...linkProps}>
        <div className="portfolio__visual">
            <div className="portfolio__scene"><div className="portfolio__frame">
                <span className="portfolio__chrome" aria-hidden="true"><i /><i /><i /></span>
                <div className="portfolio__screen">
                    <img className="portfolio__screen-fill" {...imageProps} alt="" aria-hidden="true" />
                    <img className="portfolio__img" {...imageProps} alt={project.alt} />
                </div>
            </div></div>
        </div>
        <div className="portfolio__info">
            <p className="portfolio__type">{role}</p>
            <h3 className="portfolio__name" id={titleId}>{name}</h3>
            {description && <p className="portfolio__description">{description}</p>}
            {destination && <span className="portfolio__links"><span id={linkId} className="portfolio__live">{live ? 'Zobacz na żywo' : 'Zobacz kod na GitHubie'}</span></span>}
        </div>
    </Card>;
}

export default function Portfolio() {
    return <section className="portfolio" id="portfolio" aria-labelledby="portfolio-title"><div className="shell">
        <SectionIntro title={<>Wybrane <em>realizacje.</em></>} id="portfolio-title">Projekty komercyjne i własne. Kliknij w realizację, żeby zobaczyć ją na żywo.</SectionIntro>
        <div data-project-grid>
            <div className="portfolio__toolbar" data-project-toolbar hidden>
                <div className="portfolio__filters" role="group" aria-label="Filtruj projekty">
                    {projectCategories.map(({ id, label }) => <button type="button" className="portfolio__filter" key={id} data-filter={id}
                        aria-pressed={id === 'all'} aria-controls="portfolio-projects">{id === 'client' ? 'Projekty komercyjne' : label}</button>)}
                </div>
                <p className="portfolio__status" data-project-count role="status">Liczba projektów: {portfolioProjects.length}</p>
            </div>
            <div className="portfolio__list" id="portfolio-projects" data-portfolio-list>
                {showPair && <div className="portfolio__showcase">
                    <div className="portfolio__showcase-stage">
                        <div className="portfolio__showcase-deck">
                            {featuredProjects.map(project => <ProjectCard key={project.id} project={project} />)}
                            <span className="portfolio__showcase-wipe" aria-hidden="true" />
                        </div>
                        <div className="portfolio__showcase-controls">
                            <div className="portfolio__showcase-buttons" role="group" aria-label="Wybierz projekt">
                                {featuredProjects.map(project => <button className="portfolio__showcase-button" key={project.id} type="button" aria-controls={`project-${project.id}`}>{project.name}</button>)}
                            </div>
                            <span className="portfolio__showcase-track" aria-hidden="true"><span className="portfolio__showcase-progress" /></span>
                        </div>
                    </div>
                </div>}
                {otherProjects.map(project => <ProjectCard key={project.id} project={project} />)}
            </div>
        </div>
    </div></section>;
}
