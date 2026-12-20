import { Module } from '@nestjs/common';
import { User } from './entities/user.entity';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ProfileController } from './controller/profile.controller';
import { UserController } from './controller/user.controller';
import { UserRoleController } from './controller/user-role.controller';
import { UserPermissionController } from './controller/user-permission.controller';
import { UsersService } from './service/user.service';
import { UserRoleService } from './service/user-role.service';
import { UserPermissionService } from './service/user-permission.service';
import { ProfileService } from './service/profile.service';
import { Profile } from './entities/profile.entity';
import { Role } from '../role/entities/role.entity';
import { Permission } from '../permission/entities/permission.entity';
@Module({
  imports: [TypeOrmModule.forFeature([User, Profile, Role, Permission])],
  controllers: [
    UserController,
    UserRoleController,
    UserPermissionController,
    ProfileController,
  ],
  providers: [
    UsersService,
    UserRoleService,
    UserPermissionService,
    ProfileService,
  ],
})
export class UsersModule {}
