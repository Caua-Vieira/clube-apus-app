import { Column, CreateDateColumn, Entity, Index, PrimaryGeneratedColumn } from 'typeorm';

// Comprovante de que a ficha de um desbravador já foi recebida no ano.
// Não tem nome nem data de nascimento: só um hash. Assim sobrevive quando a direção
// apaga a ficha (dados pessoais e de saúde) e continua impedindo o envio repetido.
@Entity('registration_receipts')
export class RegistrationReceipt {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Index({ unique: true })
  @Column({ name: 'identity_hash', type: 'varchar', length: 64 })
  identityHash: string;

  @Column({ type: 'int' })
  year: number;

  // A direção liberou um novo envio (por exemplo, para corrigir um dado).
  @Column({ name: 'allow_resubmit', type: 'boolean', default: false })
  allowResubmit: boolean;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt: Date;
}
