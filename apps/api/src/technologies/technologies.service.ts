import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Technology } from './entities/technology.entity';
import { CreateTechnologyDto } from './dto/create-technology.dto';
import { UpdateTechnologyDto } from './dto/update-technology.dto';

@Injectable()
export class TechnologiesService {
  constructor(
    @InjectRepository(Technology)
    private readonly technologiesRepository: Repository<Technology>,
  ) {}

  findAll(): Promise<Technology[]> {
    return this.technologiesRepository.find({ order: { name: 'ASC' } });
  }

  async findOne(id: number): Promise<Technology> {
    const technology = await this.technologiesRepository.findOneBy({ id });
    if (!technology) throw new NotFoundException('Technology not found');
    return technology;
  }

  async create(dto: CreateTechnologyDto): Promise<Technology> {
    await this.assertNameAvailable(dto.name);
    return this.technologiesRepository.save(
      this.technologiesRepository.create({ name: dto.name }),
    );
  }

  async update(id: number, dto: UpdateTechnologyDto): Promise<Technology> {
    const technology = await this.findOne(id);

    if (dto.name !== undefined && dto.name !== technology.name) {
      await this.assertNameAvailable(dto.name, id);
      technology.name = dto.name;
    }

    return this.technologiesRepository.save(technology);
  }

  async remove(id: number): Promise<void> {
    await this.findOne(id);
    await this.technologiesRepository.delete(id);
  }

  private async assertNameAvailable(name: string, exceptId?: number) {
    const qb = this.technologiesRepository
      .createQueryBuilder('technology')
      .where('LOWER(technology.name) = LOWER(:name)', { name });

    if (exceptId !== undefined) {
      qb.andWhere('technology.id != :exceptId', { exceptId });
    }

    if (await qb.getExists()) {
      throw new ConflictException('A technology with that name already exists');
    }
  }
}