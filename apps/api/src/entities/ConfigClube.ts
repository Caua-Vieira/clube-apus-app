import { Column, Entity, PrimaryColumn, UpdateDateColumn } from 'typeorm';

/**
 * Configuração única do clube (sempre a linha id = 1).
 * O código de acesso é divulgado pela direção aos pais. Trocar o código
 * incrementa a versão e derruba todas as sessões de membros antigas.
 */
@Entity('config_clube')
export class ConfigClube {
  @PrimaryColumn({ type: 'int', default: 1 })
  id: number;

  @Column({ name: 'codigo_acesso', type: 'varchar', length: 40 })
  codigoAcesso: string;

  @Column({ name: 'versao_codigo', type: 'int', default: 1 })
  versaoCodigo: number;

  @UpdateDateColumn({ name: 'atualizado_em', type: 'timestamptz' })
  atualizadoEm: Date;
}
