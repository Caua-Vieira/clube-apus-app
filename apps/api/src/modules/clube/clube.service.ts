import { AppDataSource } from '../../database/data-source';
import { ConfigClube } from '../../entities/ConfigClube';
import { HttpError } from '../../middlewares/erros';

const ID_CONFIG = 1;

// A versão do código é lida em toda requisição de membro; guardamos em memória
// para não consultar o banco toda vez. Ela é atualizada quando o código muda.
let versaoEmCache: number | null = null;

async function buscarConfig(): Promise<ConfigClube | null> {
  return AppDataSource.getRepository(ConfigClube).findOneBy({ id: ID_CONFIG });
}

export async function versaoCodigoAtual(): Promise<number> {
  if (versaoEmCache === null) {
    const config = await buscarConfig();
    versaoEmCache = config?.versaoCodigo ?? 0;
  }
  return versaoEmCache;
}

/** Confere o código digitado pelo pai. Retorna a versão atual para ir no token. */
export async function validarCodigo(codigo: string): Promise<number> {
  const config = await buscarConfig();
  if (!config) {
    throw new HttpError(503, 'O clube ainda não definiu um código de acesso');
  }
  if (config.codigoAcesso !== codigo) {
    throw new HttpError(401, 'Código inválido. Confira com a direção do clube');
  }
  return config.versaoCodigo;
}

export async function obterCodigo(): Promise<{ codigo: string | null; atualizadoEm: Date | null }> {
  const config = await buscarConfig();
  return { codigo: config?.codigoAcesso ?? null, atualizadoEm: config?.atualizadoEm ?? null };
}

/** Define ou troca o código. Trocar derruba as sessões de membro abertas com o código antigo. */
export async function definirCodigo(codigo: string): Promise<void> {
  const repo = AppDataSource.getRepository(ConfigClube);
  const atual = await buscarConfig();
  const config = repo.create({
    id: ID_CONFIG,
    codigoAcesso: codigo,
    versaoCodigo: (atual?.versaoCodigo ?? 0) + 1,
  });
  await repo.save(config);
  versaoEmCache = config.versaoCodigo;
}
