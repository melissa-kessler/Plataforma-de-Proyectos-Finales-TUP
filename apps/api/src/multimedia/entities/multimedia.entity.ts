import { Column, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn } from 'typeorm';
import { Project } from '../../projects/entities/project.entity';

@Entity('multimedia')
export class Multimedia {
  @PrimaryGeneratedColumn({ name: 'multimedia_id', type: 'int' })
  id: number;

  @ManyToOne(() => Project, (project) => project.multimedia, {
    nullable: false,
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'project_id' })
  project: Project;

  @Column({ type: 'varchar', length: 255 })
  url: string;

  @Column({ name: 'display_order', type: 'int' })
  displayOrder: number;
}