import { Column, Entity, Index, JoinColumn, ManyToOne, PrimaryGeneratedColumn } from 'typeorm';
import { ERoleModules, ERoleOperations } from '../common/utilities/db.utils';
import { Role } from './role.entity';

/** One allowed operation of one module for a role. */
@Entity({ name: 'role_permissions' })
@Index(['roleId', 'module', 'operation'], { unique: true })
export class RolePermission {
  @PrimaryGeneratedColumn()
  id: number;

  @ManyToOne(() => Role, role => role.permissions, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'roleId' })
  role: Role;

  @Column({ type: 'int' })
  roleId: number;

  @Column({ type: 'enum', enum: ERoleModules })
  module: ERoleModules;

  @Column({ type: 'enum', enum: ERoleOperations })
  operation: ERoleOperations;
}
