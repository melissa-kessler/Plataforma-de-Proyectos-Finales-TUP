import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

@Entity('categories')
export class Category {
  @PrimaryGeneratedColumn({ name: 'category_id', type: 'int' })
  id: number;

  @Column({ type: 'varchar', length: 80, unique: true })
  name: string;
}