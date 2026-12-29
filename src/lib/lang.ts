/** Texto na língua da página, para componentes que não recebem `lang`. */
export const L = (pt: string, en: string) => (document.documentElement.lang === 'en' ? en : pt);
