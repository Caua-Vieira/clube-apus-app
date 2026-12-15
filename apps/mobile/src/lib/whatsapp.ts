// wa.me abre a conversa no app do WhatsApp (ou no navegador, se não estiver instalado).
export function whatsappLink(digits: string): string {
  return `https://wa.me/${digits}`;
}

// 5515999998888 -> (15) 99999-8888
export function formatPhone(digits: string): string {
  const local = digits.startsWith('55') ? digits.slice(2) : digits;
  const ddd = local.slice(0, 2);
  const number = local.slice(2);
  const split = number.length === 9 ? 5 : 4;
  return `(${ddd}) ${number.slice(0, split)}-${number.slice(split)}`;
}

// Máscara enquanto digita: (15) 99999-8888
export function maskPhone(text: string): string {
  let d = text.replace(/\D/g, '');
  // Número colado com o DDI (+55 15 99999-8888): o 55 sai daqui e volta no salvar.
  if (d.length > 11 && d.startsWith('55')) d = d.slice(2);
  d = d.slice(0, 11);
  if (d.length <= 2) return d.length ? `(${d}` : '';
  if (d.length <= 6) return `(${d.slice(0, 2)}) ${d.slice(2)}`;
  const split = d.length === 11 ? 7 : 6;
  return `(${d.slice(0, 2)}) ${d.slice(2, split)}-${d.slice(split)}`;
}
