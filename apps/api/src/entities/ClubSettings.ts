import { Column, Entity, PrimaryColumn, UpdateDateColumn } from 'typeorm';

// Linha única (id = 1). Trocar um código incrementa a versão dele e derruba só as sessões daquele público.
@Entity('club_settings')
export class ClubSettings {
  @PrimaryColumn({ type: 'int', default: 1 })
  id: number;

  @Column({ name: 'access_code', type: 'varchar', length: 40 })
  accessCode: string;

  @Column({ name: 'access_code_version', type: 'int', default: 1 })
  accessCodeVersion: number;

  // Código da diretoria. Fica vazio até a direção criar um; sem código, ninguém entra como diretoria.
  @Column({ name: 'board_access_code', type: 'varchar', length: 40, nullable: true })
  boardAccessCode: string | null;

  @Column({ name: 'board_access_code_version', type: 'int', default: 1 })
  boardAccessCodeVersion: number;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
  updatedAt: Date;
}
