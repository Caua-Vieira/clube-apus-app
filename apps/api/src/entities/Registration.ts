import { Column, CreateDateColumn, Entity, Index, PrimaryGeneratedColumn } from 'typeorm';
import type { RegistrationStatus, RegistrationValues, Signature } from '@apus/shared';

// Ficha de cadastro + ficha médica enviadas pelo responsável.
// Guarda dados pessoais e de saúde de menores: a direção apaga depois de lançar no SGC.
@Entity('registrations')
export class Registration {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'full_name', type: 'varchar', length: 120 })
  fullName: string;

  @Column({ type: 'jsonb' })
  values: RegistrationValues;

  // Traços da assinatura desenhada na tela (veja Signature em @apus/shared).
  @Column({ type: 'jsonb' })
  signature: Signature;

  // Mesmo hash do comprovante; permite trocar a ficha quando a direção libera o reenvio.
  @Index()
  @Column({ name: 'identity_hash', type: 'varchar', length: 64, nullable: true })
  identityHash: string | null;

  @Column({ type: 'varchar', length: 10, default: 'pending' })
  status: RegistrationStatus;

  @Column({ name: 'entered_at', type: 'timestamptz', nullable: true })
  enteredAt: Date | null;

  @Index()
  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt: Date;
}
