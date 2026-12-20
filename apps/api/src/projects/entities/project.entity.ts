import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  JoinTable,
  ManyToMany,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { User } from '../../users/entities/user.entity';
import { Category } from '../../categories/entities/category.entity';
import { PublicationStatus } from '../../publication-statuses/entities/publication-status.entity';
import { Technology } from '../../technologies/entities/technology.entity';
import { Multimedia } from '../../multimedia/entities/multimedia.entity';

@Entity('projects')
export class Project {
  @PrimaryGeneratedColumn({ name: 'project_id', type: 'int' })
  id: number;

  @ManyToOne(() => User, { nullable: false })
  @JoinColumn({ name: 'creator_id' })
  creator: User;

  @ManyToOne(() => Category, { nullable: true, onDelete: 'SET NULL' })
  @JoinColumn({ name: 'category_id' })
  category: Category | null;

  @ManyToOne(() => User, { nullable: false })
  @JoinColumn({ name: 'reviewer_id' })
  reviewer: User;

  @ManyToOne(() => PublicationStatus, { nullable: false })
  @JoinColumn({ name: 'publication_status_id' })
  publicationStatus: PublicationStatus;

  @Column({ name: 'is_public', type: 'boolean' })
  isPublic: boolean;

  @Column({ type: 'varchar', length: 150 })
  title: string;

  @Column({ type: 'text' })
  description: string;

  @Column({ type: 'int' })
  year: number;

  @Column({ name: 'repository_url', type: 'varchar', length: 255, nullable: true })
  repositoryUrl: string | null;

  @Column({ name: 'demo_url', type: 'varchar', length: 255, nullable: true })
  demoUrl: string | null;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt: Date;

  @Column({ name: 'submitted_at', type: 'timestamptz', nullable: true })
  submittedAt: Date | null;

  @Column({ name: 'reviewed_at', type: 'timestamptz', nullable: true })
  reviewedAt: Date | null;

  @Column({ name: 'review_comments', type: 'text', nullable: true })
  reviewComments: string | null;

  @Column({ name: 'authorship_accepted_at', type: 'timestamptz', nullable: true })
  authorshipAcceptedAt: Date | null;

  @ManyToMany(() => Technology, { onDelete: 'CASCADE' })
  @JoinTable({
    name: 'project_technologies',
    joinColumn: { name: 'project_id', referencedColumnName: 'id' },
    inverseJoinColumn: { name: 'technology_id', referencedColumnName: 'id' },
  })
  technologies: Technology[];

  @OneToMany(() => Multimedia, (multimedia) => multimedia.project)
  multimedia: Multimedia[];

  @ManyToMany(() => User)
  @JoinTable({
    name: 'project_members',
    joinColumn: { name: 'project_id', referencedColumnName: 'id' },
    inverseJoinColumn: { name: 'user_id', referencedColumnName: 'id' },
  })
  members: User[];
}