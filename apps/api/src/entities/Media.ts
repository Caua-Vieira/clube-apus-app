import { Column, CreateDateColumn, Entity, PrimaryGeneratedColumn } from 'typeorm';

// Fotos pequenas (contatos e Sobre) ficam no próprio Postgres: são poucas e já chegam reduzidas pelo app.
// PDFs e arquivos maiores vão para o storage (R2) na branch de anexos.
@Entity('media')
export class Media {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'mime_type', type: 'varchar', length: 40 })
  mimeType: string;

  @Column({ type: 'int' })
  size: number;

  @Column({ type: 'bytea', select: false })
  data: Buffer;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt: Date;
}
