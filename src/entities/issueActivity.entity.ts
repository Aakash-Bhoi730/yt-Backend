import { Column, CreateDateColumn, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn } from 'typeorm';
import { Issue } from './issue.entity';
import { User } from './user.entity';

/** One line of an issue's History tab, e.g. 'changed State from "Open" to "Done"'. */
@Entity({ name: 'issue_activities' })
export class IssueActivity {
  @PrimaryGeneratedColumn()
  id: number;

  @ManyToOne(() => Issue, issue => issue.activities, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'issueId' })
  issue: Issue;

  @Column({ type: 'int' })
  issueId: number;

  @ManyToOne(() => User, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'actorId' })
  actor: User;

  @Column({ type: 'int' })
  actorId: number;

  @Column({ type: 'varchar', length: 500 })
  message: string;

  @CreateDateColumn()
  createdAt: Date;
}
