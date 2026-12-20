import { Body, Controller, Get, Param, ParseIntPipe, Post } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { UserPermissionService } from '../service/user-permission.service';
import { AssignUserPermissionDto } from '../dto/assign-user-permission.dto';
import { AssignUserPermissionsDto } from '../dto/assign-user-permissions.dto';
import { USER_PERMISSION_MESSAGES } from '../constants/user-permission.message';
import { Permissions } from '../../auth/decorator/permission.decorator';

@ApiBearerAuth('access-token')
@ApiTags('user-permission')
@Controller('user-permissions')
export class UserPermissionController {
  constructor(private readonly userPermissionService: UserPermissionService) {}

  @Permissions('user-permissions:assign')
  @Post()
  @ApiOperation({ summary: USER_PERMISSION_MESSAGES.ASSIGN_SUMMARY })
  async assign(@Body() dto: AssignUserPermissionDto) {
    const permissions = await this.userPermissionService.assign(dto.userId, [
      dto.permissionId,
    ]);

    return {
      permissions,
      message: USER_PERMISSION_MESSAGES.ASSIGNED,
    };
  }

  @Permissions('user-permissions:assign-bulk')
  @Post('bulk')
  @ApiOperation({ summary: USER_PERMISSION_MESSAGES.ASSIGN_BULK_SUMMARY })
  async assignBulk(@Body() dto: AssignUserPermissionsDto) {
    const permissions = await this.userPermissionService.assign(
      dto.userId,
      dto.permissionIds,
    );

    return {
      permissions,
      message: USER_PERMISSION_MESSAGES.ASSIGNED_BULK,
    };
  }

  @Permissions('user-permissions:list')
  @Get(':userId')
  @ApiOperation({ summary: USER_PERMISSION_MESSAGES.FIND_SUMMARY })
  async findByUserId(@Param('userId', ParseIntPipe) userId: number) {
    const permissions = await this.userPermissionService.findByUserId(userId);

    return {
      permissions,
      message: USER_PERMISSION_MESSAGES.FOUND,
    };
  }
}
