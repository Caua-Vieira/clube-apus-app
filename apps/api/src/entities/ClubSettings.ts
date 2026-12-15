import { Column, Entity, PrimaryColumn, UpdateDateColumn } from 'typeorm';

// Linha única (id = 1). Trocar o código incrementa a versão e derruba as sessões de membro abertas.
@Entity('club_settings')
export class ClubSettings {
  @PrimaryColumn({ type: 'int', default: 1 })
  id: number;

  @Column({ name: 'access_code', type: 'varchar', length: 40 })
  accessCode: string;

  @Column({ name: 'access_code_version', type: 'int', default: 1 })
  accessCodeVersion: number;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
  updatedAt: Date;
}
