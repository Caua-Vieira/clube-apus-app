// Máscaras dos campos da ficha, aplicadas enquanto a pessoa digita.

export function maskCpf(text: string): string {
  const d = text.replace(/\D/g, '').slice(0, 11);
  const parts = [d.slice(0, 3), d.slice(3, 6), d.slice(6, 9)].filter(Boolean).join('.');
  return d.length > 9 ? `${parts}-${d.slice(9)}` : parts;
}

export function maskCep(text: string): string {
  const d = text.replace(/\D/g, '').slice(0, 8);
  return d.length > 5 ? `${d.slice(0, 5)}-${d.slice(5)}` : d;
}
