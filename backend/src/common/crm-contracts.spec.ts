import { instanceToPlain } from 'class-transformer';
import { validateSync } from 'class-validator';
import { Lead } from '../modules/leads/entities/lead.entity';
import { CustomProperty } from '../modules/custom-properties/entities/custom-property.entity';
import { PropertyGroup } from '../modules/custom-properties/entities/property-group.entity';
import { CreateOrganizationDto } from '../modules/organizations/dto/create-organization.dto';
import { UpdateErpnextSettingsDto } from '../modules/erpnext/dto/update-erpnext-settings.dto';
import { RegisterDto } from '../modules/auth/dto/register.dto';
import { CreateCompanyDto } from '../modules/companies/dto/create-company.dto';

describe('CRM API contracts', () => {
  it('preserves the list fields under the global serializer', () => {
    const options = { excludeExtraneousValues: true };
    const lead = { leadName: 'Ada', leadScore: 0, email: 'ada@example.com' };
    const field = { key: 'size', label: 'Size', fieldType: 'number' };
    expect(instanceToPlain(Object.assign(new Lead(), lead), options)).toMatchObject(lead);
    expect(instanceToPlain(Object.assign(new CustomProperty(), field), options)).toMatchObject(field);
    expect(instanceToPlain(Object.assign(new PropertyGroup(), { name: 'Sales' }), options)).toMatchObject({ name: 'Sales' });
  });

  it('rejects malformed onboarding fields and empty ERP credentials', () => {
    const invalid = (dto: object) => validateSync(dto).map(error => error.property);
    expect(invalid(Object.assign(new RegisterDto(), { mobileNumber: 'abc' }))).toContain('mobileNumber');
    expect(invalid(Object.assign(new CreateCompanyDto(), { domain: 'not a domain' }))).toContain('domain');
    expect(invalid(Object.assign(new CreateOrganizationDto(), {
      name: 'Sales', teamSize: 'abc', phoneNumber: 'abc', website: 'not a url',
    }))).toEqual(expect.arrayContaining(['teamSize', 'phoneNumber', 'website']));
    expect(invalid(new UpdateErpnextSettingsDto())).toEqual(expect.arrayContaining(['apiKey', 'apiSecret', 'erpnextSiteUrl']));
  });
});
