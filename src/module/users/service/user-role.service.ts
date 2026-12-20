import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from '../entities/user.entity';
import { USER_MESSAGES } from '../constants/user.message';
import { Role } from '../../role/entities/role.entity';
import { ROLE_MESSAGES } from '../../role/constants/role.message';

@Injectable()
export class UserRoleService {
  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
    @InjectRepository(Role)
    private readonly roleRepository: Repository<Role>,
  ) {}

  async assignRole(userId: number, roleId: number) {
    const user = await this.userRepository.findOne({
      where: { id: userId },
      relations: { roles: true },
    });
    if (!user) {
      throw new NotFoundException(USER_MESSAGES.NOT_FOUND);
    }
    const role = await this.roleRepository.findOne({
      where: {
        id: roleId,
      },
    });
    if (!role) {
      throw new NotFoundException(ROLE_MESSAGES.NOT_FOUND);
    }

    const alreadyAssigned = user.roles.some(
      (assignedRole) => assignedRole.id === role.id,
    );

    if (!alreadyAssigned) {
      user.roles.push(role);
    }

    return await this.userRepository.save(user);
  }

  async updateRole(userId: number, roleId: number) {
    const user = await this.userRepository.findOne({
      where: {
        id: userId,
      },
      relations: {
        roles: true,
      },
    });
    if (!user) {
      throw new NotFoundException(USER_MESSAGES.NOT_FOUND);
    }
    const role = await this.roleRepository.findOne({
      where: {
        id: roleId,
      },
    });
    if (!role) {
      throw new NotFoundException(ROLE_MESSAGES.NOT_FOUND);
    }
    const alreadyAssigned = user.roles.some(
      (assignedRole) => assignedRole.id === role.id,
    );

    if (!alreadyAssigned) {
      user.roles.push(role);
    }

    return await this.userRepository.save(user);
  }

  async removeRole(userId: number, roleId: number) {
    const user = await this.userRepository.findOne({
      where: { id: userId },
      relations: { roles: true },
    });
    if (!user) {
      throw new NotFoundException(USER_MESSAGES.NOT_FOUND);
    }

    const role = await this.roleRepository.findOne({
      where: {
        id: roleId,
      },
    });
    if (!role) {
      throw new NotFoundException(ROLE_MESSAGES.NOT_FOUND);
    }

    const alreadyAssigned = user.roles.some(
      (assignedRole) => assignedRole.id === role.id,
    );
    if (!alreadyAssigned) {
      throw new BadRequestException(ROLE_MESSAGES.NOT_ASSIGNED);
    }

    user.roles = user.roles.filter(
      (assignedRole) => assignedRole.id !== role.id,
    );
    return await this.userRepository.save(user);
  }
}
