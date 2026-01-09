import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { OrganizationEntity } from '../entities/organization.entity';

@Injectable()
export class OrgsService {
  constructor(@InjectRepository(OrganizationEntity) private orgRepo: Repository<OrganizationEntity>) {}

  async findById(id: string) {
    return this.orgRepo.findOne({ where: { id } });
  }

  // return minimal info for resolver
  async findLiteById(id: string) {
    const o = await this.orgRepo.findOne({ where: { id } });
    if (!o) return null;
    return { id: o.id, parentId: o.parentId };
  }

  async createOrg(name: string, parentId?: string) {
    const o = this.orgRepo.create({ name, parentId });
    return this.orgRepo.save(o);
  }
}
