import type { Aviso as AvisoDTO } from '@apus/shared';
import { AvisoInputSchema } from '@apus/shared';
import type { z } from 'zod';

import { AppDataSource } from '../../database/data-source';
import { Aviso } from '../../entities/Aviso';
import { HttpError } from '../../middlewares/erros';

type AvisoValido = z.output<typeof AvisoInputSchema>;

const repo = () => AppDataSource.getRepository(Aviso);

function paraDTO(a: Aviso): AvisoDTO {
  return {
    id: a.id,
    titulo: a.titulo,
    mensagem: a.mensagem,
    prioridade: a.prioridade,
    autor: a.autor?.nome ?? 'Direção',
    criadoEm: a.criadoEm.toISOString(),
  };
}

/** Avisos mais recentes primeiro. */
export async function listar(limite = 30): Promise<AvisoDTO[]> {
  const avisos = await repo().find({
    relations: { autor: true },
    order: { criadoEm: 'DESC' },
    take: limite,
  });
  return avisos.map(paraDTO);
}

export async function criar(dados: AvisoValido, autorId: string): Promise<AvisoDTO> {
  const aviso = await repo().save(
    repo().create({
      titulo: dados.titulo,
      mensagem: dados.mensagem,
      prioridade: dados.prioridade,
      autorId,
    }),
  );
  // TODO (branch de notificações): se dados.notificar, enviar push aos aparelhos cadastrados.
  const salvo = await repo().findOneOrFail({ where: { id: aviso.id }, relations: { autor: true } });
  return paraDTO(salvo);
}

export async function remover(id: string): Promise<void> {
  const { affected } = await repo().delete({ id });
  if (!affected) throw new HttpError(404, 'Aviso não encontrado');
}
