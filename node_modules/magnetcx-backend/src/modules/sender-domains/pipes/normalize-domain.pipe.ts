import { PipeTransform, Injectable, BadRequestException } from '@nestjs/common';
import { normalizeDomain, validateDomain } from '../utils/sender-domain.util';

@Injectable()
export class NormalizeDomainPipe implements PipeTransform {
  transform(requestBody: any) {
    if (requestBody?.domain && typeof requestBody.domain === 'string') {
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
