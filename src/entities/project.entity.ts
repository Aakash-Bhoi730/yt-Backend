import { Column, CreateDateColumn, DeleteDateColumn, Entity, JoinColumn, ManyToOne, OneToMany, PrimaryGeneratedColumn, UpdateDateColumn } from 'typeorm';
import { Issue } from './issue.entity';
import { User } from './user.entity';

/** A container for issues, identified by a short key such as TF. */
@Entity({ name: 'projects' })
export class Project {
  @PrimaryGeneratedColumn()
  id: number;

  /** Short upper-case prefix of issue keys (TF-12) */
  @Column({ type: 'varchar', length: 5, unique: true })
  key: string;

  @Column({ type: 'varchar', length: 100 })
  name: string;

  @Column({ type: 'varchar', length: 500, nullable: true })
  description: string;

  /** Badge colour (hex) */
  @Column({ type: 'varchar', length: 7, default: '#008eff' })
  color: string;

  @ManyToOne(() => User, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'leadId' })
  lead: User;

  @Column({ type: 'int' })
  leadId: number;

  @OneToMany(() => Issue, issue => issue.project)
  issues: Issue[];

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  @DeleteDateColumn()
  deletedAt: Date;
}
