import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { RoleService } from './role.service';
import { CreateRoleDto } from './dto/create-role.dto';
import { UpdateRoleDto } from './dto/update-role.dto';
import { AssignRolePermissionDto } from './dto/assign-role-permission.dto';
import { AssignRolePermissionsDto } from './dto/assign-role-permissions.dto';
import { Permissions } from '../auth/decorator/permission.decorator';
import { ROLE_MESSAGES } from './constants/role.message';

@ApiBearerAuth('access-token')
@ApiTags('roles')
@Controller('role')
export class RoleController {
  constructor(private readonly roleService: RoleService) {}

  @Permissions('roles:create')
  @Post()
  @ApiOperation({ summary: ROLE_MESSAGES.CREATE_SUMMARY })
  async create(@Body() createRoleDto: CreateRoleDto) {
    const role = await this.roleService.create(createRoleDto);
    return {
      role,
      message: ROLE_MESSAGES.CREATED,
    };
  }

  @Permissions('roles:list')
  @Get()
  @ApiOperation({ summary: ROLE_MESSAGES.FIND_ALL_SUMMARY })
  async findAll() {
    const roles = await this.roleService.findAll();
    return {
      roles,
      message: ROLE_MESSAGES.FOUND_ALL,
    };
  }

  @Permissions('roles:list-permissions')
  @Get(':id/permissions')
  @ApiOperation({ summary: ROLE_MESSAGES.FIND_PERMISSIONS_SUMMARY })
  async findPermissions(@Param('id', ParseIntPipe) id: number) {
    const permissions = await this.roleService.findPermissions(id);
    return {
      permissions,
      message: ROLE_MESSAGES.PERMISSIONS_FOUND,
    };
  }

  @Permissions('roles:assign-permission')
  @Post(':id/permissions')
  @ApiOperation({ summary: ROLE_MESSAGES.ASSIGN_PERMISSION_SUMMARY })
  async assignPermission(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: AssignRolePermissionDto,
  ) {
    const role = await this.roleService.assignPermissions(id, [dto.permissionId]);
    return {
      role,
      message: ROLE_MESSAGES.PERMISSION_ASSIGNED,
    };
  }

  @Permissions('roles:assign-permissions')
  @Post(':id/permissions/bulk')
  @ApiOperation({ summary: ROLE_MESSAGES.ASSIGN_PERMISSIONS_SUMMARY })
  async assignPermissions(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: AssignRolePermissionsDto,
  ) {
    const role = await this.roleService.assignPermissions(id, dto.permissionIds);
    return {
      role,
      message: ROLE_MESSAGES.PERMISSIONS_ASSIGNED,
    };
  }

  @Permissions('roles:view')
  @Get(':id')
  @ApiOperation({ summary: ROLE_MESSAGES.FIND_ONE_SUMMARY })
  async findOne(@Param('id', ParseIntPipe) id: number) {
    const role = await this.roleService.findOne(id);
    return {
      role,
      message: ROLE_MESSAGES.FOUND,
    };
  }

  @Permissions('roles:update')
  @Patch(':id')
  @ApiOperation({ summary: ROLE_MESSAGES.UPDATE_SUMMARY })
  async update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateRoleDto: UpdateRoleDto,
  ) {
    const role = await this.roleService.update(id, updateRoleDto);
    return {
      role,
      message: ROLE_MESSAGES.UPDATED,
    };
  }

  @Permissions('roles:delete')
  @Delete(':id')
  @ApiOperation({ summary: ROLE_MESSAGES.DELETE_SUMMARY })
  async remove(@Param('id', ParseIntPipe) id: number) {
    await this.roleService.remove(id);
    return { message: ROLE_MESSAGES.DELETED };
  }
}
