import { Router } from 'express';
import { EventoInputSchema } from '@apus/shared';
import { z } from 'zod';

import { qualquerSessao, somenteDirecao } from '../../middlewares/autenticar';
import { validarBody } from '../../middlewares/validar';
import * as eventos from './eventos.service';

export const eventosRoutes = Router();

const idParam = z.uuid('Id inválido');

eventosRoutes.get('/', qualquerSessao, async (_req, res) => {
  res.json(await eventos.listarProximos());
});

eventosRoutes.get('/:id', qualquerSessao, async (req, res) => {
  res.json(await eventos.buscarPorId(idParam.parse(req.params.id)));
});

eventosRoutes.post('/', somenteDirecao, validarBody(EventoInputSchema), async (req, res) => {
  res.status(201).json(await eventos.criar(req.body));
});

eventosRoutes.put('/:id', somenteDirecao, validarBody(EventoInputSchema), async (req, res) => {
  res.json(await eventos.atualizar(idParam.parse(req.params.id), req.body));
});

eventosRoutes.delete('/:id', somenteDirecao, async (req, res) => {
  await eventos.remover(idParam.parse(req.params.id));
  res.status(204).end();
});
