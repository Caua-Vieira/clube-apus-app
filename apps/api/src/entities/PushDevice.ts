import { Column, CreateDateColumn, Entity, PrimaryGeneratedColumn, UpdateDateColumn } from 'typeorm';
import type { AccessRole, DevicePlatform } from '@apus/shared';

// Aparelho que recebe notificações. Guardamos a versão do código de acesso usada na
// sessão de membro: quando a direção troca o código, quem ficou com o antigo para de receber.
@Entity('push_devices')
export class PushDevice {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'varchar', length: 200, unique: true })
  token: string;

  @Column({ type: 'varchar', length: 10 })
  platform: DevicePlatform;

  @Column({ type: 'varchar', length: 20 })
  role: AccessRole;

  @Column({ name: 'access_code_version', type: 'int', nullable: true })
  accessCodeVersion: number | null;

  @Column({ name: 'leadership_user_id', type: 'uuid', nullable: true })
  leadershipUserId: string | null;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'last_seen_at', type: 'timestamptz' })
  lastSeenAt: Date;
}
