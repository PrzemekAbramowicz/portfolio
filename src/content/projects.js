import { projects } from '../components/Portfolio/projects.js';

const projectImageDescriptions = {
    'sklep-notte': 'Katalog produktów marki Notte w sklepie internetowym',
    'planet-pay': 'Strona Planet Pay z prezentacją terminali płatniczych',
    itcard: 'Serwis ITCARD prezentujący usługi płatnicze',
    'safety-cloud-hub': 'Witryna produktowa Safety Cloud Hub',
    animalactin: 'Strona Animalactin z prezentacją preparatów',
    storvi: 'Widok menedżera plików Storvi',
    'movie-app': 'Katalog filmów w Movie App',
    brainwave: 'Strona prezentująca koncepcję produktu Brainwave',
    'client-crm': 'Panel do przeglądania danych klientów',
    'great-evening': 'Strona demonstracyjna restauracji Great Evening',
};

export const portfolioProjects = [...projects]
    .sort((a, b) => Number(Boolean(b.featured)) - Number(Boolean(a.featured)))
    .map(project => ({
        ...project,
        alt: projectImageDescriptions[project.id] ?? `Podgląd projektu ${project.name}`,
        role: project.category === 'client' ? 'Projekt komercyjny · udział w projekcie' : 'Projekt własny',
    }));

