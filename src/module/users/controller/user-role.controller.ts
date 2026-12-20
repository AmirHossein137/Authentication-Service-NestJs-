import { Body, Controller, Delete, Post, Put } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { UserRoleService } from '../service/user-role.service';
import { AssignRoleDto } from '../dto/assign-role.dto';
import { ROLE_MESSAGES } from '../../role/constants/role.message';
import { Permissions } from '../../auth/decorator/permission.decorator';

@ApiBearerAuth('access-token')
@ApiTags('user-roles')
@Controller('user-roles')
export class UserRoleController {
  constructor(private readonly userRoleService: UserRoleService) {}

  @Permissions('user-roles:assign')
  @Post()
  @ApiOperation({ summary: ROLE_MESSAGES.ASSIGN_ROLE_SUMMARY })
  async assignRole(@Body() assignRoleDto: AssignRoleDto) {
    const user = await this.userRoleService.assignRole(
      assignRoleDto.userId,
      assignRoleDto.roleId,
    );

    return {
      user,
      message: ROLE_MESSAGES.ROLE_ASSIGNED,
    };
  }

  @Permissions('user-roles:update')
  @Put()
  @ApiOperation({ summary: ROLE_MESSAGES.UPDATE_ROLE_SUMMARY })
  async updateRole(@Body() assignRoleDto: AssignRoleDto) {
    const user = await this.userRoleService.updateRole(
      assignRoleDto.userId,
      assignRoleDto.roleId,
    );

    return {
      user,
      message: ROLE_MESSAGES.ROLE_UPDATED,
    };
  }

  @Permissions('user-roles:remove')
  @Delete()
  @ApiOperation({ summary: ROLE_MESSAGES.REMOVE_ROLE_SUMMARY })
  async removeRole(@Body() assignRoleDto: AssignRoleDto) {
    const user = await this.userRoleService.removeRole(
      assignRoleDto.userId,
      assignRoleDto.roleId,
    );

    return {
      user,
      message: ROLE_MESSAGES.ROLE_REMOVED,
    };
  }
}
