import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  OneToOne,
  PrimaryColumn,
  UpdateDateColumn,
} from 'typeorm';
import { User } from '../../users/entities/user.entity';

@Entity('profiles')
export class Profile {
  @PrimaryColumn({ name: 'user_id', type: 'uuid' })
  userId: string;

  @OneToOne(() => User, (user) => user.profile, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'user_id' })
  user: User;

  @Column({ name: 'is_public', type: 'boolean', default: false })
  isPublic: boolean;

  @Column({
    name: 'avatar_url',
    type: 'varchar',
    length: 500,
    nullable: true,
  })
  avatarUrl: string | null;

  @Column({
    name: 'position',
    type: 'varchar',
    length: 100,
    nullable: true,
  })
  position: string | null;

  @Column({
    name: 'public_email',
    type: 'varchar',
    length: 255,
    nullable: true,
  })
  publicEmail: string | null;

  @Column({
    name: 'bio',
    type: 'text',
    nullable: true,
  })
  bio: string | null;

  @Column({
    name: 'github_url',
    type: 'varchar',
    length: 255,
    nullable: true,
  })
  githubUrl: string | null;

  @Column({
    name: 'linkedin_url',
    type: 'varchar',
    length: 255,
    nullable: true,
  })
  linkedinUrl: string | null;

  @Column({
    name: 'website_url',
    type: 'varchar',
    length: 255,
    nullable: true,
  })
  websiteUrl: string | null;

  @Column({
    name: 'skills',
    type: 'varchar',
    length: 50,
    array: true,
    default: [],
  })
  skills: string[];

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
  updatedAt: Date;
}
