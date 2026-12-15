import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Comment } from '../entities/comment.entity';
import { Issue } from '../entities/issue.entity';
import { Project } from '../entities/project.entity';
import { SharedModule } from '../shared/shared.module';
import { IssuesController } from './issues.controller';
import { IssuesService } from './issues.service';

@Module({
  imports: [TypeOrmModule.forFeature([Issue, Comment, Project]), SharedModule],
  controllers: [IssuesController],
  providers: [IssuesService],
})
export class IssuesModule {}
