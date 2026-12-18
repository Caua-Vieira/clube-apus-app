import { Column, CreateDateColumn, Entity, Index, JoinColumn, ManyToOne, PrimaryGeneratedColumn } from 'typeorm';
import type { AnnouncementPriority, Audience } from '@apus/shared';

import { LeadershipUser } from './LeadershipUser';

@Entity('announcements')
export class Announcement {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'varchar', length: 120 })
  title: string;

  @Column({ type: 'text' })
  message: string;

  @Column({ type: 'varchar', length: 20, default: 'normal' })
  priority: AnnouncementPriority;

  @Column({ type: 'varchar', length: 20, default: 'all' })
  audience: Audience;

  @Column({ name: 'author_id', type: 'uuid' })
  authorId: string;

  @ManyToOne(() => LeadershipUser, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'author_id' })
  author: LeadershipUser;

  @Index()
  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt: Date;
}
