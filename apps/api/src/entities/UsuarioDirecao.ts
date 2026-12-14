import { Column, CreateDateColumn, Entity, PrimaryGeneratedColumn } from 'typeorm';

/** Membro da diretoria com acesso ao painel (login com e-mail e senha). */
@Entity('usuarios_direcao')
export class UsuarioDirecao {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'varchar', length: 120 })
  nome: string;

  @Column({ type: 'varchar', length: 160, unique: true })
  email: string;

  /** Ex.: Diretor, Diretora associada, Secretária. */
  @Column({ type: 'varchar', length: 60 })
  cargo: string;

  @Column({ name: 'senha_hash', type: 'varchar', select: false })
  senhaHash: string;

  @Column({ type: 'boolean', default: true })
  ativo: boolean;

  @CreateDateColumn({ name: 'criado_em', type: 'timestamptz' })
  criadoEm: Date;
}
