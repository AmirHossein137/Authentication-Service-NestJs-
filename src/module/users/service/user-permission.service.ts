import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository } from 'typeorm';
import { User } from '../entities/user.entity';
import { Permission } from '../../permission/entities/permission.entity';
import { USER_MESSAGES } from '../constants/user.message';
import { PERMISSION_MESSAGES } from '../../permission/constants/permission.message';

@Injectable()
export class UserPermissionService {
  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
    @InjectRepository(Permission)
    private readonly permissionRepository: Repository<Permission>,
  ) {}

  async assign(userId: number, permissionIds: number[]) {
    const user = await this.getUserWithPermissions(userId);
    const permissions = await this.getPermissions(permissionIds);
    const assignedIds = new Set(user.permissions.map((item) => item.id));

    for (const permission of permissions) {
      if (!assignedIds.has(permission.id)) {
        user.permissions.push(permission);
      }
    }

    await this.userRepository.save(user);
    return this.findByUserId(userId);
  }

  async findByUserId(userId: number) {
    const user = await this.userRepository.findOne({
      where: { id: userId },
      relations: { permissions: true, roles: { permissions: true } },
    });

    if (!user) {
      throw new NotFoundException(USER_MESSAGES.NOT_FOUND);
    }

    const permissions = new Map<number, Permission>();

    for (const role of user.roles ?? []) {
      for (const permission of role.permissions ?? []) {
        permissions.set(permission.id, permission);
      }
    }

    for (const permission of user.permissions ?? []) {
      permissions.set(permission.id, permission);
    }

    return [...permissions.values()];
  }

  private async getUserWithPermissions(userId: number) {
    const user = await this.userRepository.findOne({
      where: { id: userId },
      relations: { permissions: true },
    });

    if (!user) {
      throw new NotFoundException(USER_MESSAGES.NOT_FOUND);
    }

    user.permissions ??= [];
    return user;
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
