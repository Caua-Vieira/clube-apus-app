import { Router } from 'express';
import { EntradaCodigoSchema, type EntradaCodigoInput } from '@apus/shared';

import { somenteDirecao } from '../../middlewares/autenticar';
import { validarBody } from '../../middlewares/validar';
import { definirCodigo, obterCodigo } from './clube.service';

export const clubeRoutes = Router();

// A direção vê o código atual para divulgar aos pais.
clubeRoutes.get('/codigo', somenteDirecao, async (_req, res) => {
  res.json(await obterCodigo());
});

clubeRoutes.put('/codigo', somenteDirecao, validarBody(EntradaCodigoSchema), async (req, res) => {
  const { codigo } = req.body as EntradaCodigoInput;
  await definirCodigo(codigo);
  res.status(204).end();
});
