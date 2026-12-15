import { Body, Controller, Delete, Get, Param, ParseIntPipe, Patch, Post, Req, UseGuards } from '@nestjs/common';
import { ApiBearerAuth } from '@nestjs/swagger';
import { RolePermission } from '../common/decorator/role-permission.decorator';
import { ERoleModules, ERoleOperations } from '../common/utilities/db.utils';
import { responseMessage } from '../common/utilities/responseMessages.utils';
import { PermissionGuard } from '../guards/permission.guard';
import { IRequiredPermission } from '../interface/permission.interface';
import { ExtendedRequest } from '../middleware/verify-token.middleware';
import { CreateProjectDto, UpdateProjectDto } from './dto/project.dto';
import { ProjectsService } from './projects.service';

const permission = (operation: ERoleOperations): IRequiredPermission[] => [{ module: ERoleModules.PROJECTS, operation }];
/** Issue screens show project names, so reading projects is also allowed with the Issues permission. */
const VIEW_PERMISSIONS: IRequiredPermission[] = [...permission(ERoleOperations.ENABLE), { module: ERoleModules.ISSUES, operation: ERoleOperations.ENABLE }];

@Controller('projects')
@ApiBearerAuth('authorization')
@UseGuards(PermissionGuard)
export class ProjectsController {
  constructor(private readonly projectsService: ProjectsService) {}

  @Get()
  @RolePermission(VIEW_PERMISSIONS)
  async findAll() {
    const data = await this.projectsService.findAll();
    return { data, message: responseMessage.fetchMessage('Projects') };
  }

  @Get(':id')
  @RolePermission(VIEW_PERMISSIONS)
  async findOne(@Param('id', ParseIntPipe) id: number) {
    const data = await this.projectsService.findOne(id);
    return { data, message: responseMessage.fetchMessage('Project') };
  }

  @Post()
  @RolePermission(permission(ERoleOperations.ADD))
  async create(@Body() dto: CreateProjectDto, @Req() req: ExtendedRequest) {
    const data = await this.projectsService.create(dto, req.userDetails);
    return { data, message: responseMessage.addMessage('Project') };
  }

  @Patch(':id')
  @RolePermission(permission(ERoleOperations.EDIT))
  async update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateProjectDto, @Req() req: ExtendedRequest) {
    const data = await this.projectsService.update(id, dto, req.userDetails);
    return { data, message: responseMessage.updateMessage('Project') };
  }

  @Delete(':id')
  @RolePermission(permission(ERoleOperations.DELETE))
  async remove(@Param('id', ParseIntPipe) id: number, @Req() req: ExtendedRequest) {
    await this.projectsService.remove(id, req.userDetails);
    return { message: responseMessage.deleteMessage('Project') };
  }
}
