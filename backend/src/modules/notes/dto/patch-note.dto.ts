import { OmitType, PartialType } from '@nestjs/mapped-types';
import { BaseNoteDto } from './base-note.dto';

export class PatchNoteDto extends PartialType(
  OmitType(BaseNoteDto, ['associations', 'files']),
) {}
