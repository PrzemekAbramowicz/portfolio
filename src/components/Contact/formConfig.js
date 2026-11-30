import { site } from '../../content/site';
import { href } from '../../paths';

export const formEndpoint = import.meta.env.BASE_URL === '/'
    ? href('/contact.php') : new URL('/contact.php', site.origin).href;

export const fields = [
    { name: 'name', label: 'Imię', hint: 'wymagane', autoComplete: 'given-name', required: true, maxLength: 100 },
    { name: 'phone', label: 'Telefon', hint: 'opcjonalnie', type: 'tel', autoComplete: 'tel', maxLength: 30 },
    { name: 'email', label: 'E-mail', hint: 'wymagany', type: 'email', autoComplete: 'email', required: true, maxLength: 254, wide: true },
    { name: 'message', label: 'Wiadomość', hint: 'wymagana', required: true, rows: 5, maxLength: 5000, wide: true, placeholder: 'Co chcesz stworzyć? Jeśli znasz termin lub budżet, możesz je podać.' },
];
