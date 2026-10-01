import { PipeTransform, Injectable, BadRequestException } from '@nestjs/common';
import { normalizeDomain, validateDomain } from '../utils/sender-domain.util';

@Injectable()
export class NormalizeDomainPipe implements PipeTransform {
  transform(requestBody: unknown): unknown {
    if (isDomainRecord(requestBody) && typeof requestBody.domain === 'string') {
      const normalized = normalizeDomain(requestBody.domain);
      const error = validateDomain(normalized);

      if (error) {
        throw new BadRequestException(error);
      }

      return {
        ...requestBody,
        domain: normalized,
      };
    }
    return requestBody;
  }
}

function isDomainRecord(value: unknown): value is Record<string, unknown> & {
  domain?: unknown;
} {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}
