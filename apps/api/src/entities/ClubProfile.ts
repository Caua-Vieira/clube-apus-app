import { Column, Entity, PrimaryColumn, UpdateDateColumn } from 'typeorm';

// Linha única (id = 1) com o que a direção edita na aba Sobre e o link do grupo dos pais.
@Entity('club_profile')
export class ClubProfile {
  @PrimaryColumn({ type: 'int', default: 1 })
  id: number;

  @Column({ name: 'parents_group_url', type: 'varchar', length: 200, nullable: true })
  parentsGroupUrl: string | null;

  @Column({ name: 'founded_year', type: 'int', nullable: true })
  foundedYear: number | null;

  @Column({ type: 'text', default: '' })
  history: string;

  @Column({ name: 'last_year', type: 'text', default: '' })
  lastYear: string;

  @Column({ name: 'about_photo_ids', type: 'jsonb', default: () => "'[]'" })
  aboutPhotoIds: string[];

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
  updatedAt: Date;
}
