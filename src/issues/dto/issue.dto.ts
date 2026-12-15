import { Type } from 'class-transformer';
import { ArrayMaxSize, IsArray, IsEnum, IsInt, IsNotEmpty, IsOptional, IsString, MaxLength } from 'class-validator';
import { EIssuePriority, EIssueState, EIssueType } from '../../common/utilities/db.utils';

export class CreateIssueDto {
  @Type(() => Number)
  @IsInt()
  projectId: number;

  @IsString()
  @IsNotEmpty()
  @MaxLength(200)
  title: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsEnum(EIssueState)
  state?: EIssueState;

  @IsOptional()
  @IsEnum(EIssuePriority)
  priority?: EIssuePriority;

  @IsOptional()
  @IsEnum(EIssueType)
  type?: EIssueType;

  /** null = unassigned */
  @IsOptional()
  @IsInt()
  assigneeId?: number | null;

  /** Label of an environment field value, null = no environment */
  @IsOptional()
  @IsString()
  environment?: string | null;

  @IsOptional()
  @IsArray()
  @ArrayMaxSize(50)
  @IsString({ each: true })
  modules?: string[];
}

export class UpdateIssueDto {
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  @MaxLength(200)
  title?: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsEnum(EIssueState)
  state?: EIssueState;

  @IsOptional()
  @IsEnum(EIssuePriority)
  priority?: EIssuePriority;

  @IsOptional()
  @IsEnum(EIssueType)
  type?: EIssueType;

  @IsOptional()
  @IsInt()
  assigneeId?: number | null;

  @IsOptional()
  @IsString()
  environment?: string | null;

  @IsOptional()
  @IsArray()
  @ArrayMaxSize(50)
  @IsString({ each: true })
  modules?: string[];
}

export class AddCommentDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(10000)
  text: string;
}

export enum EIssueSort {
  UPDATED = 'updated',
  CREATED = 'created',
  PRIORITY = 'priority',
}

/** Query string of GET /issues. Every filter is optional and they combine with AND. */
export class ListIssuesDto {
  /** Matches key, title or description */
  @IsOptional()
  @IsString()
  q?: string;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  project?: number;

  @IsOptional()
  @IsEnum(EIssueState)
  state?: EIssueState;

  @IsOptional()
  @IsEnum(EIssuePriority)
  priority?: EIssuePriority;

  @IsOptional()
  @IsEnum(EIssueType)
  type?: EIssueType;

  /** A user id, or "unassigned" */
  @IsOptional()
  @IsString()
  assignee?: string;

  /** An environment label, or "none" */
  @IsOptional()
  @IsString()
  environment?: string;

  /** A module label */
  @IsOptional()
  @IsString()
  module?: string;

  @IsOptional()
  @IsEnum(EIssueSort)
  sort?: EIssueSort;
}
