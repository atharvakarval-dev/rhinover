import {
  Injectable,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ClsService } from 'nestjs-cls';
import { Auth } from '../../common/enums/auth.enum';
import { CurrentUserContext } from '../../common/interfaces/current-user-context.interface';
import { Product } from './entities/product.entity';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { ListProductsDto } from './dto/list-products.dto';

@Injectable()
export class ProductService {
  constructor(
    @InjectRepository(Product)
    private readonly productRepository: Repository<Product>,
    private readonly cls: ClsService,
  ) {}

  private getUser(): CurrentUserContext {
    return this.cls.get<CurrentUserContext>(Auth.CURRENT_USER);
  }

  async create(dto: CreateProductDto): Promise<Product> {
    const user = this.getUser();

    // Check SKU collision within organization
    const existing = await this.productRepository.findOne({
      where: {
        organizationId: user.organizationId,
        sku: dto.sku.trim(),
      },
    });

    if (existing) {
      throw new ConflictException(`SKU "${dto.sku}" already exists in this organization.`);
    }

    const product = this.productRepository.create({
      ...dto,
      name: dto.name.trim(),
      sku: dto.sku.trim(),
      organizationId: user.organizationId,
      createdBy: user.id,
      updatedBy: user.id,
      unitPrice: Number(dto.unitPrice) || 0,
      taxRate: Number(dto.taxRate) || 0,
      currency: dto.currency || 'USD',
      isActive: dto.isActive !== undefined ? dto.isActive : true,
    });

    return this.productRepository.save(product);
  }

  async findAll(dto: ListProductsDto) {
    const user = this.getUser();
    const take = dto.take ?? 50;
    const skip = dto.skip ?? 0;

    const qb = this.productRepository
      .createQueryBuilder('product')
      .leftJoinAndSelect('product.creator', 'creator')
      .where('product.organizationId = :orgId', { orgId: user.organizationId });

    if (dto.search && dto.search.trim()) {
      const term = `%${dto.search.trim()}%`;
      qb.andWhere('(product.name ILIKE :term OR product.sku ILIKE :term OR product.description ILIKE :term)', {
        term,
      });
    }

    if (dto.category && dto.category.trim()) {
      qb.andWhere('product.category = :category', { category: dto.category.trim() });
    }

    if (dto.isActive !== undefined) {
      qb.andWhere('product.isActive = :isActive', { isActive: dto.isActive });
    }

    qb.orderBy('product.createdAt', 'DESC');
    qb.skip(skip).take(take);

    const [data, total] = await qb.getManyAndCount();

    return {
      data,
      total,
      take,
      skip,
    };
  }

  async findOne(id: number): Promise<Product> {
    const user = this.getUser();
    const product = await this.productRepository.findOne({
      where: { id, organizationId: user.organizationId },
      relations: ['creator'],
    });

    if (!product) {
      throw new NotFoundException(`Product with ID ${id} not found.`);
    }

    return product;
  }

  async update(id: number, dto: UpdateProductDto): Promise<Product> {
    const product = await this.findOne(id);
    const user = this.getUser();
    product.updatedBy = user.id;

    if (dto.sku && dto.sku.trim() !== product.sku) {
      const existing = await this.productRepository.findOne({
        where: {
          organizationId: user.organizationId,
          sku: dto.sku.trim(),
        },
      });
      if (existing && existing.id !== id) {
        throw new ConflictException(`SKU "${dto.sku}" already exists in this organization.`);
      }
      product.sku = dto.sku.trim();
    }

    if (dto.name !== undefined) product.name = dto.name.trim();
    if (dto.description !== undefined) product.description = dto.description;
    if (dto.unitPrice !== undefined) product.unitPrice = Number(dto.unitPrice);
    if (dto.currency !== undefined) product.currency = dto.currency;
    if (dto.isActive !== undefined) product.isActive = dto.isActive;
    if (dto.category !== undefined) product.category = dto.category;
    if (dto.taxRate !== undefined) product.taxRate = Number(dto.taxRate);

    return this.productRepository.save(product);
  }

  async remove(id: number): Promise<{ success: boolean; message: string }> {
    const product = await this.findOne(id);
    await this.productRepository.remove(product);
    return { success: true, message: `Product "${product.name}" deleted successfully.` };
  }

  async getCategories(): Promise<string[]> {
    const user = this.getUser();
    const result = await this.productRepository
      .createQueryBuilder('product')
      .select('DISTINCT product.category', 'category')
      .where('product.organizationId = :orgId', { orgId: user.organizationId })
      .andWhere('product.category IS NOT NULL AND product.category != \'\'')
      .getRawMany();

    return result.map((r) => r.category).filter(Boolean);
  }
}
