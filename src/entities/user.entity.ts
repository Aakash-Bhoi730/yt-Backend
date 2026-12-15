import { Column, CreateDateColumn, DeleteDateColumn, Entity, PrimaryGeneratedColumn, UpdateDateColumn } from 'typeorm';
import { EUserRole, EUserStatus } from '../common/utilities/db.utils';

/** A person who can log in, report and work on issues. Users are deactivated, never hard deleted. */
@Entity({ name: 'users' })
export class User {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'varchar', length: 100 })
  fullName: string;

  /** Login id */
  @Column({ type: 'varchar', length: 150, unique: true })
  email: string;

  /** bcrypt hash, excluded from normal queries */
  @Column({ type: 'varchar', length: 255, select: false })
  password: string;

  @Column({ type: 'enum', enum: EUserRole, default: EUserRole.MEMBER })
  role: EUserRole;

  @Column({ type: 'enum', enum: EUserStatus, default: EUserStatus.ACTIVE })
  status: EUserStatus;

  @Column({ type: 'datetime', nullable: true })
  lastLoginAt: Date | null;

  /** Login tokens issued before this moment are rejected, so changing a password signs out other sessions. Precision 6 so MySQL does not round it up. */
  @Column({ type: 'datetime', precision: 6, nullable: true, select: false })
  passwordChangedAt: Date | null;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  @DeleteDateColumn()
  deletedAt: Date;
}
