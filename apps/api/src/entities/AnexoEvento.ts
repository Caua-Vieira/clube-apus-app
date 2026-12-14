import { Column, CreateDateColumn, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn } from 'typeorm';

import { Evento } from './Evento';

/** PDF ou imagem ligado a um evento (autorização, checklist...). O arquivo fica no storage (R2). */
@Entity('anexos_evento')
export class AnexoEvento {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'varchar', length: 160 })
  nome: string;

  /** Chave do objeto no bucket. A URL de download é montada a partir dela. */
  @Column({ name: 'chave_storage', type: 'varchar', length: 300 })
  chaveStorage: string;

  @Column({ name: 'evento_id', type: 'uuid' })
  eventoId: string;

  @ManyToOne(() => Evento, (evento) => evento.anexos, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'evento_id' })
  evento: Evento;

  @CreateDateColumn({ name: 'criado_em', type: 'timestamptz' })
  criadoEm: Date;
}
