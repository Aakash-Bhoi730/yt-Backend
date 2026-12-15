import { Column, CreateDateColumn, DeleteDateColumn, Entity, Index, JoinColumn, ManyToOne, OneToMany, PrimaryGeneratedColumn, UpdateDateColumn } from 'typeorm';
import { EIssuePriority, EIssueState, EIssueType } from '../common/utilities/db.utils';
import { Comment } from './comment.entity';
import { IssueActivity } from './issueActivity.entity';
import { Project } from './project.entity';
import { User } from './user.entity';

/** A bug, task, feature or improvement tracked inside a project. */
@Entity({ name: 'issues' })
@Index(['projectId', 'number'], { unique: true })
@Index(['projectId', 'state'])
export class Issue {
  @PrimaryGeneratedColumn()
  id: number;

  /** Public id, project key + number (TF-12) */
  @Column({ type: 'varchar', length: 20, unique: true })
  key: string;

  /** Running number inside the project */
  @Column({ type: 'int' })
  number: number;

  @ManyToOne(() => Project, project => project.issues, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'projectId' })
  project: Project;

  @Column({ type: 'int' })
  projectId: number;

  @Column({ type: 'varchar', length: 200 })
  title: string;

  @Column({ type: 'text', nullable: true })
  description: string;

  @Column({ type: 'enum', enum: EIssueState, default: EIssueState.OPEN })
  state: EIssueState;

  @Column({ type: 'enum', enum: EIssuePriority, default: EIssuePriority.NORMAL })
  priority: EIssuePriority;

  @Column({ type: 'enum', enum: EIssueType, default: EIssueType.TASK })
  type: EIssueType;

  @ManyToOne(() => User, { nullable: true, onDelete: 'SET NULL' })
  @JoinColumn({ name: 'assigneeId' })
  assignee: User;

  @Column({ type: 'int', nullable: true })
  assigneeId: number | null;

  @ManyToOne(() => User, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'reporterId' })
  reporter: User;

  @Column({ type: 'int' })
  reporterId: number;

  /** Label of a field_values row of kind environment (LIVE, QA...) */
  @Column({ type: 'varchar', length: 100, nullable: true })
  environment: string | null;

  /** Labels of field_values rows of kind module, always set (use []) */
  @Column({ type: 'json' })
  modules: string[];

  @OneToMany(() => Comment, comment => comment.issue)
  comments: Comment[];

  @OneToMany(() => IssueActivity, activity => activity.issue)
  activities: IssueActivity[];

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  @DeleteDateColumn()
  deletedAt: Date;
}
