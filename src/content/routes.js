const homePage = {
    path: '/', kind: 'home', title: 'Strony i sklepy internetowe dla firm',
    description: 'Projektuję strony firmowe i sklepy internetowe. Modernizuję działające strony i zajmuję się ich obsługą techniczną. Przemysław Abramowicz.',
};

export const notFoundPage = {
    path: '/404.html', kind: 'notFound', title: 'Strona nie istnieje',
    description: 'Wróć na stronę główną, żeby zobaczyć ofertę, realizacje i kontakt do Przemysława Abramowicza.',
};

export const pages = [homePage];

export const resolvePage = path => path === '/' ? homePage : notFoundPage;
