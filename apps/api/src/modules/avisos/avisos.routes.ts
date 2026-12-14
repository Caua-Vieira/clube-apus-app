import { Router } from 'express';
import { AvisoInputSchema } from '@apus/shared';
import { z } from 'zod';

import { qualquerSessao, somenteDirecao } from '../../middlewares/autenticar';
import { validarBody } from '../../middlewares/validar';
import * as avisos from './avisos.service';

export const avisosRoutes = Router();

avisosRoutes.get('/', qualquerSessao, async (_req, res) => {
  res.json(await avisos.listar());
});

avisosRoutes.post('/', somenteDirecao, validarBody(AvisoInputSchema), async (req, res) => {
  const sessao = req.sessao;
  if (sessao?.perfil !== 'direcao') throw new Error('Sessão da direção esperada');
  res.status(201).json(await avisos.criar(req.body, sessao.sub));
});

avisosRoutes.delete('/:id', somenteDirecao, async (req, res) => {
  await avisos.remover(z.uuid('Id inválido').parse(req.params.id));
  res.status(204).end();
});
