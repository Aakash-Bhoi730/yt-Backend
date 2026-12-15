import { Column, CreateDateColumn, DeleteDateColumn, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn, UpdateDateColumn } from 'typeorm';
import { EUserRole, EUserStatus } from '../common/utilities/db.utils';
import { Role } from './role.entity';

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

  /** The kind of user: admin or member. Not to be confused with `userRole`, the permission role. */
  @Column({ type: 'enum', enum: EUserRole, default: EUserRole.MEMBER })
  role: EUserRole;

  @Column({ type: 'enum', enum: EUserStatus, default: EUserStatus.ACTIVE })
  status: EUserStatus;

  @Column({ type: 'datetime', nullable: true })
  lastLoginAt: Date | null;

  /** Part of every login token. Logout and password changes add 1, which signs out all of the user's sessions. */
  @Column({ type: 'int', default: 0, select: false })
  tokenVersion: number;

  /** Permissions come from this role. Admins (role = admin) skip permission checks, so they need none. */
  @ManyToOne(() => Role, { nullable: true, onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'roleId' })
  userRole: Role | null;

  @Column({ type: 'int', nullable: true })
  roleId: number | null;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  @DeleteDateColumn()
  deletedAt: Date;
}
