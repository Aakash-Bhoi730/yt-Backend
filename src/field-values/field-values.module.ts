import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { FieldValue } from '../entities/fieldValue.entity';
import { SharedModule } from '../shared/shared.module';
import { FieldValuesController } from './field-values.controller';
import { FieldValuesService } from './field-values.service';

@Module({
  imports: [TypeOrmModule.forFeature([FieldValue]), SharedModule],
  controllers: [FieldValuesController],
  providers: [FieldValuesService],
})
export class FieldValuesModule {}
