import { Controller, Get, Param, ParseIntPipe } from '@nestjs/common';
import { PermissionService } from './permission.service';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { PERMISSION_MESSAGES } from './constants/permission.message';
import { Permissions } from '../auth/decorator/permission.decorator';

@ApiBearerAuth('access-token')
@ApiTags('permissions')
@Controller('permission')
export class PermissionController {
  constructor(private readonly permissionService: PermissionService) {}

  @Permissions('permissions:list')
  @Get()
  @ApiOperation({ summary: PERMISSION_MESSAGES.FIND_ALL_SUMMARY })
  async findAll() {
    const permissions = await this.permissionService.findAll();
    return {
      permissions,
      message: PERMISSION_MESSAGES.FOUND_ALL,
    };
  }
  
  @Permissions('permissions:view')
  @Get(':id')
  @ApiOperation({ summary: PERMISSION_MESSAGES.FIND_ONE_SUMMARY })
  async findOne(@Param('id', ParseIntPipe) id: number) {
    const permission = await this.permissionService.findOne(id);
    return {
      permission,
      message: PERMISSION_MESSAGES.FOUND,
    };
  }
}
