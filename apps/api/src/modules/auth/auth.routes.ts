import { Router } from 'express';
import {
  EntradaCodigoSchema,
  LoginDirecaoSchema,
  type EntradaCodigoInput,
  type LoginDirecaoInput,
} from '@apus/shared';

import { validarBody } from '../../middlewares/validar';
import { entrarComCodigo, loginDirecao } from './auth.service';

export const authRoutes = Router();

authRoutes.post('/direcao', validarBody(LoginDirecaoSchema), async (req, res) => {
  const { email, senha } = req.body as LoginDirecaoInput;
  res.json(await loginDirecao(email, senha));
});

authRoutes.post('/codigo', validarBody(EntradaCodigoSchema), async (req, res) => {
  const { codigo } = req.body as EntradaCodigoInput;
  res.json(await entrarComCodigo(codigo));
});
