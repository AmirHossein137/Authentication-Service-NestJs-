import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Not, Repository } from 'typeorm';
import { Role } from './entities/role.entity';
import { CreateRoleDto } from './dto/create-role.dto';
import { UpdateRoleDto } from './dto/update-role.dto';
import { ROLE_MESSAGES } from './constants/role.message';
import { Permission } from '../permission/entities/permission.entity';
import { PERMISSION_MESSAGES } from '../permission/constants/permission.message';

const SUPER_ADMIN_ROLE = 'super_admin';

@Injectable()
export class RoleService {
  constructor(
    @InjectRepository(Role)
    private readonly roleRepository: Repository<Role>,
    @InjectRepository(Permission)
    private readonly permissionRepository: Repository<Permission>,
  ) {}

  async create(createRoleDto: CreateRoleDto) {
    await this.ensureNameAvailable(createRoleDto.name);
    const role = this.roleRepository.create(createRoleDto);
    return this.roleRepository.save(role);
  }

  findAll() {
    return this.roleRepository.find({
      order: { id: 'ASC' },
    });
  }

  async findOne(id: number) {
    const role = await this.roleRepository.findOne({
      where: { id },
      relations: { permissions: true },
    });

    if (!role) {
      throw new NotFoundException(ROLE_MESSAGES.NOT_FOUND);
    }

    return role;
  }

  async update(id: number, updateRoleDto: UpdateRoleDto) {
    const role = await this.findOne(id);

    if (role.name === SUPER_ADMIN_ROLE && updateRoleDto.name) {
      throw new BadRequestException(ROLE_MESSAGES.SUPER_ADMIN_PROTECTED);
    }

    if (updateRoleDto.name && updateRoleDto.name !== role.name) {
      await this.ensureNameAvailable(updateRoleDto.name, id);
    }

    Object.assign(role, updateRoleDto);
    return this.roleRepository.save(role);
  }

  async remove(id: number) {
    const role = await this.findOne(id);

    if (role.name === SUPER_ADMIN_ROLE) {
      throw new BadRequestException(ROLE_MESSAGES.SUPER_ADMIN_PROTECTED);
    }

    await this.roleRepository.remove(role);
  }

  async assignPermissions(roleId: number, permissionIds: number[]) {
    const role = await this.findOne(roleId);
    const permissions = await this.getPermissions(permissionIds);
    const assignedIds = new Set(role.permissions.map((item) => item.id));

    for (const permission of permissions) {
      if (!assignedIds.has(permission.id)) {
        role.permissions.push(permission);
      }
    }

    await this.roleRepository.save(role);
    return this.findOne(roleId);
  }

  async findPermissions(roleId: number) {
    const role = await this.findOne(roleId);
    return role.permissions;
  }

  private async ensureNameAvailable(name: string, excludeId?: number) {
    const existing = await this.roleRepository.findOne({
      where: excludeId ? { name, id: Not(excludeId) } : { name },
    });

    if (existing) {
      throw new ConflictException(ROLE_MESSAGES.ALREADY_EXISTS);
    }
  }

  private async getPermissions(permissionIds: number[]) {
    const uniqueIds = [...new Set(permissionIds)];
    const permissions = await this.permissionRepository.find({
      where: { id: In(uniqueIds) },
    });

    if (permissions.length !== uniqueIds.length) {
      throw new NotFoundException(PERMISSION_MESSAGES.NOT_FOUND);
    }

    return permissions;
  }
}
