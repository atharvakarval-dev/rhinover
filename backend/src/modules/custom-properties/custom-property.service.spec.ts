import { ClsService } from 'nestjs-cls';
import { Repository } from 'typeorm';
import { OrganizationUser } from '../organizations/entities/organization-user.entity';
import { CustomProperty } from './entities/custom-property.entity';
import { CustomPropertyValue } from './entities/custom-property-value.entity';
import { PropertyGroup } from './entities/property-group.entity';
import { CustomPropertyService } from './custom-property.service';

describe('CustomPropertyService', () => {
  let service: CustomPropertyService;
  let properties: jest.Mocked<Partial<Repository<CustomProperty>>>;
  let groups: jest.Mocked<Partial<Repository<PropertyGroup>>>;
  let values: jest.Mocked<Partial<Repository<CustomPropertyValue>>>;
  let dataSource: { getRepository: jest.Mock };

  beforeEach(() => {
    properties = { find: jest.fn().mockResolvedValue([]) };
    groups = { find: jest.fn().mockResolvedValue([]) };
    values = { find: jest.fn().mockResolvedValue([]) };
    dataSource = { getRepository: jest.fn() };
    service = new CustomPropertyService(
      properties as Repository<CustomProperty>,
      groups as Repository<PropertyGroup>,
      values as Repository<CustomPropertyValue>,
      {} as Repository<OrganizationUser>,
      dataSource as never,
      { get: () => ({ id: 9, organizationId: 7 }) } as unknown as ClsService,
    );
  });

  it('lists only definitions belonging to the active organization', async () => {
    await service.list();
    expect(groups.find).toHaveBeenCalledWith(
      expect.objectContaining({ where: { organizationId: 7 } }),
    );
    expect(properties.find).toHaveBeenCalledWith(
      expect.objectContaining({ where: { organizationId: 7 } }),
    );
  });
});
