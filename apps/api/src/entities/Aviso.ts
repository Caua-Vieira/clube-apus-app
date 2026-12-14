import { Column, CreateDateColumn, Entity, Index, JoinColumn, ManyToOne, PrimaryGeneratedColumn } from 'typeorm';
import type { PrioridadeAviso } from '@apus/shared';

import { UsuarioDirecao } from './UsuarioDirecao';

@Entity('avisos')
export class Aviso {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'varchar', length: 120 })
  titulo: string;

  @Column({ type: 'text' })
  mensagem: string;

  @Column({ type: 'varchar', length: 20, default: 'normal' })
  prioridade: PrioridadeAviso;

  @Column({ name: 'autor_id', type: 'uuid' })
  autorId: string;

  @ManyToOne(() => UsuarioDirecao, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'autor_id' })
  autor: UsuarioDirecao;

  @Index()
  @CreateDateColumn({ name: 'criado_em', type: 'timestamptz' })
  criadoEm: Date;
}
