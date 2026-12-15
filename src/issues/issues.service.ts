import { BadRequestException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, EntityManager, In, Repository } from 'typeorm';
import { IUserDetails } from '../common/models/common.model';
import { EFieldKind, EIssuePriority, EUserRole, EUserStatus } from '../common/utilities/db.utils';
import { PRIORITY_LABELS, STATE_LABELS, TYPE_LABELS } from '../common/utilities/issue-labels';
import { responseMessage } from '../common/utilities/responseMessages.utils';
import { Comment } from '../entities/comment.entity';
import { FieldValue } from '../entities/fieldValue.entity';
import { Issue } from '../entities/issue.entity';
import { IssueActivity } from '../entities/issueActivity.entity';
import { Project } from '../entities/project.entity';
import { User } from '../entities/user.entity';
import { CreateIssueDto, EIssueSort, ListIssuesDto, UpdateIssueDto } from './dto/issue.dto';

type Refs = Pick<UpdateIssueDto, 'assigneeId' | 'environment' | 'modules'>;

const PRIORITY_ORDER = [EIssuePriority.CRITICAL, EIssuePriority.MAJOR, EIssuePriority.NORMAL, EIssuePriority.MINOR].map(p => `'${p}'`).join(', ');

@Injectable()
export class IssuesService {
  constructor(
    @InjectRepository(Issue) private readonly issues: Repository<Issue>,
    @InjectRepository(Comment) private readonly comments: Repository<Comment>,
    private readonly dataSource: DataSource,
  ) {}

  findAll(filters: ListIssuesDto): Promise<Issue[]> {
    const qb = this.issues.createQueryBuilder('issue');

    if (filters.q?.trim()) {
      const like = `%${filters.q.trim().replace(/[\\%_]/g, '\\$&')}%`;
      qb.andWhere('(issue.key LIKE :like OR issue.title LIKE :like OR issue.description LIKE :like)', { like });
    }
    if (filters.project) qb.andWhere('issue.projectId = :project', { project: filters.project });
    if (filters.state) qb.andWhere('issue.state = :state', { state: filters.state });
    if (filters.priority) qb.andWhere('issue.priority = :priority', { priority: filters.priority });
    if (filters.type) qb.andWhere('issue.type = :type', { type: filters.type });

    if (filters.assignee === 'unassigned') qb.andWhere('issue.assigneeId IS NULL');
    else if (filters.assignee) {
      const assigneeId = Number(filters.assignee);
      if (!Number.isInteger(assigneeId)) throw new BadRequestException('assignee must be a user id or "unassigned"');
      qb.andWhere('issue.assigneeId = :assigneeId', { assigneeId });
    }

    if (filters.environment === 'none') qb.andWhere('issue.environment IS NULL');
    else if (filters.environment) qb.andWhere('issue.environment = :environment', { environment: filters.environment });

    if (filters.module) qb.andWhere('JSON_CONTAINS(issue.modules, JSON_QUOTE(:module))', { module: filters.module });

    switch (filters.sort) {
      case EIssueSort.CREATED:
        qb.orderBy('issue.createdAt', 'DESC');
        break;
      case EIssueSort.PRIORITY:
        qb.orderBy(`FIELD(issue.priority, ${PRIORITY_ORDER})`, 'ASC').addOrderBy('issue.updatedAt', 'DESC');
        break;
      default:
        qb.orderBy('issue.updatedAt', 'DESC');
    }

    return qb.addOrderBy('issue.id', 'DESC').getMany();
  }

  /** One issue with its comments and History, oldest first. Users are returned as ids. */
  async findByKey(key: string): Promise<Issue> {
    const issue = await this.issues.findOne({
      where: { key: key.toUpperCase() },
      relations: { comments: true, activities: true },
      order: { comments: { createdAt: 'ASC', id: 'ASC' }, activities: { createdAt: 'ASC', id: 'ASC' } },
    });
    if (!issue) throw new NotFoundException(responseMessage.notFoundMessage('Issue'));
    return issue;
  }

  async create(dto: CreateIssueDto, actor: IUserDetails): Promise<Issue> {
    const key = await this.dataSource.transaction(async em => {
      // Locking the project row serialises numbering, so two simultaneous creates cannot take the same number.
      const project = await em.findOne(Project, { where: { id: dto.projectId }, lock: { mode: 'pessimistic_write' } });
      if (!project) throw new NotFoundException(responseMessage.notFoundMessage('Project'));

      const refs = await this.resolveRefs(em, dto);

      // Soft-deleted issues still hold their key in the unique index, so they count towards the next number.
      const { max } = await em.createQueryBuilder(Issue, 'issue').withDeleted().select('MAX(issue.number)', 'max').where('issue.projectId = :id', { id: project.id }).getRawOne();
      const number = Number(max ?? 0) + 1;

      const issue = await em.save(
        em.create(Issue, {
          key: `${project.key}-${number}`,
          number,
          projectId: project.id,
          title: dto.title.trim(),
          description: dto.description ?? null,
          state: dto.state,
          priority: dto.priority,
          type: dto.type,
          assigneeId: refs.assigneeId ?? null,
          reporterId: actor.userId,
          environment: refs.environment ?? null,
          modules: refs.modules ?? [],
        }),
      );
      await em.save(em.create(IssueActivity, { issueId: issue.id, actorId: actor.userId, message: 'created this issue' }));

      return issue.key;
    });

    return this.findByKey(key);
  }

  async update(key: string, dto: UpdateIssueDto, actor: IUserDetails): Promise<Issue> {
    await this.dataSource.transaction(async em => {
      const issue = await em.findOne(Issue, { where: { key: key.toUpperCase() }, lock: { mode: 'pessimistic_write' } });
      if (!issue) throw new NotFoundException(responseMessage.notFoundMessage('Issue'));

      const refs = await this.resolveRefs(em, dto);
      const messages = await this.describeChanges(em, issue, dto, refs);
      if (!messages.length) return;

      if (dto.title !== undefined) issue.title = dto.title.trim();
      if (dto.description !== undefined) issue.description = dto.description;
      if (dto.state !== undefined) issue.state = dto.state;
      if (dto.priority !== undefined) issue.priority = dto.priority;
      if (dto.type !== undefined) issue.type = dto.type;
      if (refs.assigneeId !== undefined) issue.assigneeId = refs.assigneeId;
      if (refs.environment !== undefined) issue.environment = refs.environment;
      if (refs.modules !== undefined) issue.modules = refs.modules;

      await em.save(issue);
      await em.save(messages.map(message => em.create(IssueActivity, { issueId: issue.id, actorId: actor.userId, message })));
    });

    return this.findByKey(key);
  }

  async addComment(key: string, text: string, actor: IUserDetails): Promise<Comment> {
    const issue = await this.issues.findOne({ where: { key: key.toUpperCase() }, select: { id: true } });
    if (!issue) throw new NotFoundException(responseMessage.notFoundMessage('Issue'));

    const comment = await this.comments.save(this.comments.create({ issueId: issue.id, authorId: actor.userId, text: text.trim() }));
    await this.issues.update(issue.id, { updatedAt: new Date() });

    return comment;
  }

  async remove(key: string, actor: IUserDetails): Promise<void> {
    const issue = await this.issues.findOne({ where: { key: key.toUpperCase() }, relations: { project: true } });
    if (!issue) throw new NotFoundException(responseMessage.notFoundMessage('Issue'));

    const allowed = actor.userType === EUserRole.ADMIN || issue.reporterId === actor.userId || issue.project.leadId === actor.userId;
    if (!allowed) throw new ForbiddenException('Only the reporter, the project lead or an admin can delete this issue');

    await this.issues.softDelete(issue.id);
  }

  /**
   * Checks that the assignee, environment and modules exist and returns them in canonical form
   * (field value labels are case-insensitive in the database, so "qa" is stored as "QA").
   * Fields that were not sent stay undefined.
   */
  private async resolveRefs(em: EntityManager, input: Refs): Promise<Refs> {
    const refs: Refs = {};

    if (input.assigneeId !== undefined) {
      if (input.assigneeId !== null && !(await em.existsBy(User, { id: input.assigneeId, status: EUserStatus.ACTIVE }))) throw new BadRequestException('Assignee must be an active user');
      refs.assigneeId = input.assigneeId;
    }

    if (input.environment !== undefined) {
      if (input.environment === null || input.environment === '') refs.environment = null;
      else {
        const value = await em.findOneBy(FieldValue, { kind: EFieldKind.ENVIRONMENT, label: input.environment });
        if (!value) throw new BadRequestException(`Unknown environment "${input.environment}"`);
        refs.environment = value.label;
      }
    }

    if (input.modules !== undefined) {
      const wanted = [...new Set(input.modules)];
      const found = wanted.length ? await em.findBy(FieldValue, { kind: EFieldKind.MODULE, label: In(wanted) }) : [];
      const canonical = new Map(found.map(v => [v.label.toLowerCase(), v.label]));
      const unknown = wanted.filter(m => !canonical.has(m.toLowerCase()));
      if (unknown.length) throw new BadRequestException(`Unknown module: ${unknown.join(', ')}`);
      refs.modules = [...new Set(wanted.map(m => canonical.get(m.toLowerCase())))];
    }

    return refs;
  }

  /** The History lines for a patch, in the wording the frontend already uses. Empty when nothing really changes. */
  private async describeChanges(em: EntityManager, issue: Issue, dto: UpdateIssueDto, refs: Refs): Promise<string[]> {
    const messages: string[] = [];
    const change = (field: string, from: string, to: string) => messages.push(`changed ${field} from "${from}" to "${to}"`);

    if (dto.state !== undefined && dto.state !== issue.state) change('State', STATE_LABELS[issue.state], STATE_LABELS[dto.state]);
    if (dto.priority !== undefined && dto.priority !== issue.priority) change('Priority', PRIORITY_LABELS[issue.priority], PRIORITY_LABELS[dto.priority]);
    if (dto.type !== undefined && dto.type !== issue.type) change('Type', TYPE_LABELS[issue.type], TYPE_LABELS[dto.type]);
    if (dto.title !== undefined && dto.title.trim() !== issue.title) messages.push('updated the title');
    if (dto.description !== undefined && dto.description !== (issue.description ?? '')) messages.push('updated the description');
    if (refs.environment !== undefined && refs.environment !== issue.environment) change('Environment', issue.environment ?? 'No Environment', refs.environment ?? 'No Environment');

    // Module order is not meaningful, so a reorder alone is not a change.
    if (refs.modules !== undefined && [...refs.modules].sort().join() !== [...issue.modules].sort().join()) {
      change('Module', issue.modules.join(', ') || 'None', refs.modules.join(', ') || 'None');
    }

    if (refs.assigneeId !== undefined && refs.assigneeId !== issue.assigneeId) {
      const ids = [issue.assigneeId, refs.assigneeId].filter((id): id is number => id !== null);
      const names = new Map((await em.findBy(User, { id: In(ids) })).map(u => [u.id, u.fullName]));
      change('Assignee', names.get(issue.assigneeId) ?? 'Unassigned', names.get(refs.assigneeId) ?? 'Unassigned');
    }

    return messages;
  }
}
