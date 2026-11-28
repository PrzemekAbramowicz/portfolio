import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faArrowDown, faArrowRight } from '@fortawesome/free-solid-svg-icons';
import { faGithub, faLinkedinIn } from '@fortawesome/free-brands-svg-icons';
import { tiltHandlers } from '../tilt';

const Hero = () => (
    <section className='hero' aria-labelledby='hero-title'>
        <div className='hero__wrapper container'>
            <div className='hero__content' data-reveal>
                <p className='hero__pretitle'>Przemysław Abramowicz <span>Frontend Developer</span></p>
                <h1 id='hero-title' className='hero__title'>Strony, które <em>robią wrażenie.</em></h1>
                <p className='hero__subtitle'>Tworzę strony firmowe, sklepy internetowe i aplikacje webowe. Pomagam przełożyć pomysł lub gotowy projekt graficzny na stronę, z której wygodnie korzysta się na każdym ekranie.</p>
                <div className='hero__actions'>
                    <a className='button button--primary' href='#contact'>Omówmy projekt <FontAwesomeIcon icon={faArrowRight} /></a>
                    <a className='button button--secondary' href='#portfolio'>Zobacz realizacje <FontAwesomeIcon icon={faArrowDown} /></a>
                </div>
            </div>
            <div className='hero__visual' data-reveal='depth' {...tiltHandlers}>
                <div className='hero__scene'>
                    <span className='hero__orbit hero__orbit--back' aria-hidden='true' />
                    <span className='hero__orbit hero__orbit--front' aria-hidden='true' />
                    <figure className='hero__portrait'>
                        <img src={`${import.meta.env.BASE_URL}img/portfolio-portrait.webp`} alt='Przemysław Abramowicz' width='840' height='1120' fetchPriority='high' />
                    </figure>
                    <span className='hero__flare' aria-hidden='true' />
                </div>
            </div>
            <div className='hero__footer'>
                <p>Warszawa · współpraca zdalna</p>
                <div className='hero__socials'>
                    <a href='https://github.com/PrzemekAbramowicz' target='_blank' rel='noopener noreferrer' aria-label='GitHub (nowa karta)'><FontAwesomeIcon icon={faGithub} /></a>
                    <a href='https://www.linkedin.com/in/przemysław-abramowicz-11408b245/' target='_blank' rel='noopener noreferrer' aria-label='LinkedIn (nowa karta)'><FontAwesomeIcon icon={faLinkedinIn} /></a>
                </div>
            </div>
        </div>
    </section>
);

export default Hero;
