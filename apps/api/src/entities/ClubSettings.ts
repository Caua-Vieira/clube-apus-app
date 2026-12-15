import { Column, Entity, PrimaryColumn, UpdateDateColumn } from 'typeorm';

/**
 * Single-row club settings (always id = 1).
 * The access code is shared by leadership with parents. Changing the code bumps
 * the version, which invalidates every existing member session.
 */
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
