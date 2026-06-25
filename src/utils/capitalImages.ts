export function capitalImagePath(capital: string): string {
  const slug = capital
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLocaleLowerCase("pt-BR")
    .replace(/\s+/g, "-");

  return `/images/capitals/${slug}.webp`;
}
