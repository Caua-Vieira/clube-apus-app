import { And, IsNull, LessThan, MoreThanOrEqual } from 'typeorm';

import { AppDataSource } from '../../database/data-source';
import { Event } from '../../entities/Event';
import { sendToAll } from '../notifications/notifications.service';

const TIME_ZONE = 'America/Sao_Paulo';
// O Brasil não tem horário de verão desde 2019, então o fuso de São Paulo é fixo.
const UTC_OFFSET = '-03:00';

const dayFormat = new Intl.DateTimeFormat('en-CA', { timeZone: TIME_ZONE });
const timeFormat = new Intl.DateTimeFormat('pt-BR', { timeZone: TIME_ZONE, hour: '2-digit', minute: '2-digit' });

// Início do dia (00:00 em São Paulo) daqui a `days` dias.
function startOfDay(days: number): Date {
  const date = dayFormat.format(new Date(Date.now() + days * 86_400_000));
  return new Date(`${date}T00:00:00${UTC_OFFSET}`);
}

// Avisa os eventos de amanhã que ainda não tiveram lembrete. Pode rodar mais de uma vez por dia.
export async function sendEventReminders(): Promise<{ sent: number }> {
  const repo = AppDataSource.getRepository(Event);
  const events = await repo.find({
    where: {
      startsAt: And(MoreThanOrEqual(startOfDay(1)), LessThan(startOfDay(2))),
      reminderSentAt: IsNull(),
    },
    order: { startsAt: 'ASC' },
  });

  for (const event of events) {
    await sendToAll({
      title: `Amanhã: ${event.title}`,
      body: [`às ${timeFormat.format(event.startsAt)}`, event.location].filter(Boolean).join(' · '),
      data: { kind: 'event', eventId: event.id },
    });
    event.reminderSentAt = new Date();
    await repo.save(event);
  }

  return { sent: events.length };
}
