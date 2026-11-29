import Logo from '../Logo/Logo';

const Footer = () => {
    return (
        <footer className='footer'>
            <div className='footer__wrapper container'>
                <a href='#' className='footer__logo' aria-label='Abramowicz.dev — strona główna'>
                    <Logo />
                </a>
                <ul className='footer__list'>
                    <li className='footer__item'>
                        <a className='footer__item-link' href='#portfolio'>
                            <span className='nav-link-label'>Realizacje</span>
                        </a>
                    </li>
                    <li className='footer__item'>
                        <a className='footer__item-link' href='#skills'>
                            <span className='nav-link-label'>Oferta</span>
                        </a>
                    </li>
                    <li className='footer__item'>
                        <a className='footer__item-link' href='#proces'>
                            <span className='nav-link-label'>Proces</span>
                        </a>
                    </li>
                    <li className='footer__item'>
                        <a className='footer__item-link' href='#contact'>
                            <span className='nav-link-label'>Kontakt</span>
                        </a>
                    </li>
                </ul>
                <p className='footer__copyright'>&copy; {new Date().getFullYear()} Abramowicz.dev</p>
            </div>
        </footer>
    );
};

export default Footer;
