import { Body, Controller, Delete, Get, HttpCode, Param, Patch, Post, Query } from '@nestjs/common';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { User } from '../entities/user.entity';
import { AddCommentDto, CreateIssueDto, ListIssuesDto, UpdateIssueDto } from './dto/issue.dto';
import { IssuesService } from './issues.service';

@Controller('issues')
export class IssuesController {
  constructor(private readonly issues: IssuesService) {}

  @Get()
  findAll(@Query() filters: ListIssuesDto) {
    return this.issues.findAll(filters);
  }

  @Get(':key')
  findOne(@Param('key') key: string) {
    return this.issues.findByKey(key);
  }

  @Post()
  create(@Body() dto: CreateIssueDto, @CurrentUser() actor: User) {
    return this.issues.create(dto, actor);
  }

  @Patch(':key')
  update(@Param('key') key: string, @Body() dto: UpdateIssueDto, @CurrentUser() actor: User) {
    return this.issues.update(key, dto, actor);
  }

  @Delete(':key')
  @HttpCode(204)
  remove(@Param('key') key: string, @CurrentUser() actor: User) {
    return this.issues.remove(key, actor);
  }

  @Post(':key/comments')
  addComment(@Param('key') key: string, @Body() dto: AddCommentDto, @CurrentUser() actor: User) {
    return this.issues.addComment(key, dto.text, actor);
  }
}
