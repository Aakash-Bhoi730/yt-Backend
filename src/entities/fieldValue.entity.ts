import { Column, CreateDateColumn, Entity, Index, PrimaryGeneratedColumn } from 'typeorm';
import { EFieldKind } from '../common/utilities/db.utils';

/** Selectable value of a custom issue field (Environment, Module). Issues store the label. */
@Entity({ name: 'field_values' })
@Index(['kind', 'label'], { unique: true })
export class FieldValue {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'enum', enum: EFieldKind })
  kind: EFieldKind;

  @Column({ type: 'varchar', length: 100 })
  label: string;

  /** Chip colour (hex), used by environments */
  @Column({ type: 'varchar', length: 7, nullable: true })
  color: string;

  /** Single letter shown in the coloured badge */
  @Column({ type: 'varchar', length: 2, nullable: true })
  badge: string;

  /** Small grey text next to the label in the dropdown */
  @Column({ type: 'varchar', length: 150, nullable: true })
  hint: string;

  @CreateDateColumn()
  createdAt: Date;
}
