import { ConflictException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { EFieldKind } from '../common/utilities/db.utils';
import { responseMessage } from '../common/utilities/responseMessages.utils';
import { FieldValue } from '../entities/fieldValue.entity';
import { CreateFieldValueDto } from './dto/field-value.dto';

@Injectable()
export class FieldValuesService {
  constructor(@InjectRepository(FieldValue) private readonly values: Repository<FieldValue>) {}

  findAll(kind?: EFieldKind): Promise<FieldValue[]> {
    return this.values.find({ where: kind ? { kind } : {}, order: { kind: 'ASC', id: 'ASC' } });
  }

  async create(dto: CreateFieldValueDto): Promise<FieldValue> {
    const label = dto.label.trim();
    // Labels are compared case-insensitively by the column collation, so "qa" clashes with "QA".
    if (await this.values.existsBy({ kind: dto.kind, label })) throw new ConflictException(responseMessage.alreadyExists(label));

    return this.values.save(this.values.create({ kind: dto.kind, label, color: dto.color ?? null, badge: dto.badge ?? null, hint: dto.hint ?? null }));
  }
}
