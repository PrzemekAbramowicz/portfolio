const blank = {
    name: 'Podaj imię.',
    email: 'Podaj adres e-mail, żebym mógł odpowiedzieć.',
    message: 'Napisz kilka słów o tym, czego potrzebujesz.',
};

export function validateContactField(field) {
    const { name, required, maxLength } = field;
    const value = field.value.trim();
    if (!value) return required ? blank[name] : '';
    if (maxLength > 0 && value.length > maxLength) return `Wpisz maksymalnie ${maxLength} znaków.`;

    if (name === 'email' && !/^[^\s@]+@[^\s@.]+(?:\.[^\s@.]+)+$/.test(value)) return 'Wpisz poprawny adres e-mail, np. anna@example.com.';
    if (name === 'phone' && (!/^\+?[\d\s().-]+$/.test(value) || !/^\d{7,15}$/.test(value.replace(/\D/g, '')))) return 'Podaj poprawny numer telefonu lub zostaw pole puste.';
    return '';
}
