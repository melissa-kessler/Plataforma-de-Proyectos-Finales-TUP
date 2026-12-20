import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

@Entity('technologies')
export class Technology {
  @PrimaryGeneratedColumn({ name: 'technology_id', type: 'int' })
  id: number;

  @Column({ type: 'varchar', length: 60, unique: true })
  name: string;
}