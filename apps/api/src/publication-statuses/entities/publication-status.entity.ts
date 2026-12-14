import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';
import { PublicationStatusName } from '../publication-statuses.constants';

@Entity('publication_statuses')
export class PublicationStatus {
  @PrimaryGeneratedColumn({ name: 'publication_status_id', type: 'int' })
  id: number;

  @Column({ type: 'varchar', length: 20, unique: true })
  name: PublicationStatusName;
}