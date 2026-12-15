const WEEKDAYS = ['DOM', 'SEG', 'TER', 'QUA', 'QUI', 'SEX', 'SÁB'];

export function weekday(iso: string): string {
  return WEEKDAYS[new Date(iso).getDay()];
}

export function dayOfMonth(iso: string): string {
  return String(new Date(iso).getDate());
}

export function dateTime(iso: string): string {
  return new Date(iso).toLocaleString('pt-BR', {
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function relativeTime(iso: string): string {
  const days = Math.floor((Date.now() - new Date(iso).getTime()) / 86_400_000);
  if (days <= 0) return 'hoje';
  if (days === 1) return 'ontem';
  return `há ${days} dias`;
}

export function daysUntil(iso: string): number {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const target = new Date(iso);
  target.setHours(0, 0, 0, 0);
  return Math.round((target.getTime() - today.getTime()) / 86_400_000);
}

// Campos de data e hora do formulário são texto com máscara (DD/MM/AAAA e HH:MM).
export function maskDate(text: string): string {
  const digits = text.replace(/\D/g, '').slice(0, 8);
  return [digits.slice(0, 2), digits.slice(2, 4), digits.slice(4)].filter(Boolean).join('/');
}

export function maskTime(text: string): string {
  const digits = text.replace(/\D/g, '').slice(0, 4);
  return [digits.slice(0, 2), digits.slice(2)].filter(Boolean).join(':');
}

export function toDateInput(iso: string): string {
  const d = new Date(iso);
  return `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()}`;
}

export function toTimeInput(iso: string): string {
  const d = new Date(iso);
  return `${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

// Monta o ISO no fuso do aparelho; devolve null se a data ou a hora não existirem (ex.: 31/02).
export function combineDateTime(date: string, time: string): string | null {
  const dateMatch = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(date);
  const timeMatch = /^(\d{2}):(\d{2})$/.exec(time);
  if (!dateMatch || !timeMatch) return null;

  const [, day, month, year] = dateMatch.map(Number);
  const [, hours, minutes] = timeMatch.map(Number);
  const result = new Date(year, month - 1, day, hours, minutes);
  const valid =
    result.getDate() === day && result.getMonth() === month - 1 && result.getHours() === hours && minutes < 60;
  return valid ? result.toISOString() : null;
}

function pad(n: number): string {
  return String(n).padStart(2, '0');
}
