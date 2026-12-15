import { BadRequestException, ConflictException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { IUserDetails } from '../common/models/common.model';
import { EIssueState, EUserRole, EUserStatus } from '../common/utilities/db.utils';
import { responseMessage } from '../common/utilities/responseMessages.utils';
import { Issue } from '../entities/issue.entity';
import { Project } from '../entities/project.entity';
import { User } from '../entities/user.entity';
import { CreateProjectDto, UpdateProjectDto } from './dto/project.dto';

export type ProjectWithCounts = Project & { issueCount: number; doneCount: number };

@Injectable()
export class ProjectsService {
  constructor(
    @InjectRepository(Project) private readonly projects: Repository<Project>,
    @InjectRepository(Issue) private readonly issues: Repository<Issue>,
    @InjectRepository(User) private readonly users: Repository<User>,
  ) {}

  async findAll(): Promise<ProjectWithCounts[]> {
    const [projects, counts] = await Promise.all([
      this.projects.find({ order: { name: 'ASC' } }),
      this.issues
        .createQueryBuilder('issue')
        .select('issue.projectId', 'projectId')
        .addSelect('COUNT(*)', 'total')
        .addSelect('SUM(issue.state = :done)', 'done')
        .setParameter('done', EIssueState.DONE)
        .groupBy('issue.projectId')
        .getRawMany<{ projectId: number; total: string; done: string }>(),
    ]);

    const byProject = new Map(counts.map(c => [Number(c.projectId), c]));
    return projects.map(p => ({ ...p, issueCount: Number(byProject.get(p.id)?.total ?? 0), doneCount: Number(byProject.get(p.id)?.done ?? 0) }));
  }

  async findOne(id: number): Promise<Project> {
    const project = await this.projects.findOneBy({ id });
    if (!project) throw new NotFoundException(responseMessage.notFoundMessage('Project'));
    return project;
  }

  async create(dto: CreateProjectDto, actor: IUserDetails): Promise<Project> {
    // Soft-deleted projects keep their key reserved by the unique index, so check them too.
    if (await this.projects.exists({ where: { key: dto.key }, withDeleted: true })) throw new ConflictException(responseMessage.alreadyExists(`A project with key ${dto.key}`));

    const leadId = dto.leadId ?? actor.userId;
    await this.assertActiveUser(leadId);

    const created = await this.projects.save(this.projects.create({ key: dto.key, name: dto.name.trim(), description: dto.description?.trim() || null, color: dto.color, leadId }));
    return this.findOne(created.id);
  }

  async update(id: number, dto: UpdateProjectDto, actor: IUserDetails): Promise<Project> {
    const project = await this.findOne(id);
    this.assertCanManage(project, actor);

    if (dto.leadId !== undefined && dto.leadId !== project.leadId) {
      await this.assertActiveUser(dto.leadId);
      project.leadId = dto.leadId;
    }
    if (dto.name !== undefined) project.name = dto.name.trim();
    if (dto.description !== undefined) project.description = dto.description.trim() || null;
    if (dto.color !== undefined) project.color = dto.color;

    await this.projects.save(project);
    return this.findOne(id);
  }

  async remove(id: number, actor: IUserDetails): Promise<void> {
    const project = await this.findOne(id);
    this.assertCanManage(project, actor);

    if (await this.issues.existsBy({ projectId: id })) throw new ConflictException(responseMessage.projectHasIssues());
    await this.projects.softDelete(id);
  }

  private assertCanManage(project: Project, actor: IUserDetails): void {
    if (actor.userType !== EUserRole.ADMIN && project.leadId !== actor.userId) throw new ForbiddenException('Only the project lead or an admin can do this');
  }

  private async assertActiveUser(id: number): Promise<void> {
    if (!(await this.users.existsBy({ id, status: EUserStatus.ACTIVE }))) throw new BadRequestException('Lead must be an active user');
  }
}
