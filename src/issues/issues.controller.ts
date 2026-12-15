import { Body, Controller, Delete, Get, Param, Patch, Post, Query, Req, UseGuards } from '@nestjs/common';
import { ApiBearerAuth } from '@nestjs/swagger';
import { RolePermission } from '../common/decorator/role-permission.decorator';
import { ERoleModules, ERoleOperations } from '../common/utilities/db.utils';
import { responseMessage } from '../common/utilities/responseMessages.utils';
import { PermissionGuard } from '../guards/permission.guard';
import { IRequiredPermission } from '../interface/permission.interface';
import { ExtendedRequest } from '../middleware/verify-token.middleware';
import { AddCommentDto, CreateIssueDto, ListIssuesDto, UpdateIssueDto } from './dto/issue.dto';
import { IssuesService } from './issues.service';

const issuePermission = (operation: ERoleOperations): IRequiredPermission[] => [{ module: ERoleModules.ISSUES, operation }];
const commentPermission = (operation: ERoleOperations): IRequiredPermission[] => [{ module: ERoleModules.COMMENTS, operation }];

@Controller('issues')
@ApiBearerAuth('authorization')
@UseGuards(PermissionGuard)
export class IssuesController {
  constructor(private readonly issuesService: IssuesService) {}

  @Get()
  @RolePermission(issuePermission(ERoleOperations.ENABLE))
  async findAll(@Query() filters: ListIssuesDto) {
    const data = await this.issuesService.findAll(filters);
    return { data, message: responseMessage.fetchMessage('Issues') };
  }

  @Get(':key')
  @RolePermission(issuePermission(ERoleOperations.ENABLE))
  async findOne(@Param('key') key: string) {
    const data = await this.issuesService.findByKey(key);
    return { data, message: responseMessage.fetchMessage('Issue') };
  }

  @Post()
  @RolePermission(issuePermission(ERoleOperations.ADD))
  async create(@Body() dto: CreateIssueDto, @Req() req: ExtendedRequest) {
    const data = await this.issuesService.create(dto, req.userDetails);
    return { data, message: responseMessage.addMessage('Issue') };
  }

  @Patch(':key')
  @RolePermission(issuePermission(ERoleOperations.EDIT))
  async update(@Param('key') key: string, @Body() dto: UpdateIssueDto, @Req() req: ExtendedRequest) {
    const data = await this.issuesService.update(key, dto, req.userDetails);
    return { data, message: responseMessage.updateMessage('Issue') };
  }

  @Delete(':key')
  @RolePermission(issuePermission(ERoleOperations.DELETE))
  async remove(@Param('key') key: string, @Req() req: ExtendedRequest) {
    await this.issuesService.remove(key, req.userDetails);
    return { message: responseMessage.deleteMessage('Issue') };
  }

  @Post(':key/comments')
  @RolePermission(commentPermission(ERoleOperations.ADD))
  async addComment(@Param('key') key: string, @Body() dto: AddCommentDto, @Req() req: ExtendedRequest) {
    const data = await this.issuesService.addComment(key, dto.text, req.userDetails);
    return { data, message: responseMessage.addMessage('Comment') };
  }
}
