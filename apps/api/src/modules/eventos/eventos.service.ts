import { MoreThanOrEqual } from 'typeorm';
import type { Evento as EventoDTO } from '@apus/shared';
import { EventoInputSchema } from '@apus/shared';
import type { z } from 'zod';

import { AppDataSource } from '../../database/data-source';
import { Evento } from '../../entities/Evento';
import { HttpError } from '../../middlewares/erros';

type EventoValido = z.output<typeof EventoInputSchema>;

const repo = () => AppDataSource.getRepository(Evento);

export function paraDTO(e: Evento): EventoDTO {
  return {
    id: e.id,
    titulo: e.titulo,
    descricao: e.descricao,
    tipo: e.tipo,
    local: e.local,
    inicio: e.inicio.toISOString(),
    fim: e.fim?.toISOString() ?? null,
    // O upload para o storage entra numa próxima etapa; a URL será montada a partir da chave.
    anexos: (e.anexos ?? []).map((a) => ({ id: a.id, nome: a.nome, url: a.chaveStorage })),
    criadoEm: e.criadoEm.toISOString(),
  };
}

/** Próximos eventos (incluindo os que estão acontecendo agora), em ordem de data. */
export async function listarProximos(): Promise<EventoDTO[]> {
  const inicioDeHoje = new Date();
  inicioDeHoje.setHours(0, 0, 0, 0);

  const eventos = await repo().find({
    where: [{ inicio: MoreThanOrEqual(inicioDeHoje) }, { fim: MoreThanOrEqual(new Date()) }],
    relations: { anexos: true },
    order: { inicio: 'ASC' },
  });
  return eventos.map(paraDTO);
}

export async function buscarPorId(id: string): Promise<EventoDTO> {
  const evento = await repo().findOne({ where: { id }, relations: { anexos: true } });
  if (!evento) throw new HttpError(404, 'Evento não encontrado');
  return paraDTO(evento);
}

export async function criar(dados: EventoValido): Promise<EventoDTO> {
  const evento = repo().create({
    titulo: dados.titulo,
    descricao: dados.descricao ?? null,
    tipo: dados.tipo,
    local: dados.local ?? null,
    inicio: new Date(dados.inicio),
    fim: dados.fim ? new Date(dados.fim) : null,
    anexos: [],
  });
  await repo().save(evento);
  // TODO (branch de notificações): se dados.notificar, enviar push aos aparelhos cadastrados.
  return paraDTO(evento);
}

export async function atualizar(id: string, dados: EventoValido): Promise<EventoDTO> {
  const evento = await repo().findOne({ where: { id }, relations: { anexos: true } });
  if (!evento) throw new HttpError(404, 'Evento não encontrado');

  Object.assign(evento, {
    titulo: dados.titulo,
    descricao: dados.descricao ?? null,
    tipo: dados.tipo,
    local: dados.local ?? null,
    inicio: new Date(dados.inicio),
    fim: dados.fim ? new Date(dados.fim) : null,
  });
  await repo().save(evento);
  return paraDTO(evento);
}

export async function remover(id: string): Promise<void> {
  const { affected } = await repo().delete({ id });
  if (!affected) throw new HttpError(404, 'Evento não encontrado');
}
