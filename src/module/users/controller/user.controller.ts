import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Post,
  Put,
} from '@nestjs/common';
import { UsersService } from '../service/user.service';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { CreateUserDto } from '../dto/create-user.dto';
import { USER_MESSAGES } from '../constants/user.message';
import { UpdateUserDto } from '../dto/update-user.dto';
import { Permissions } from '../../auth/decorator/permission.decorator';

@ApiBearerAuth('access-token')
@ApiTags('users')
@Controller('users')
export class UserController {
  constructor(private readonly userService: UsersService) {}

  @Permissions('users:create')
  @Post()
  @ApiOperation({ summary: USER_MESSAGES.CREATE_SUMMARY })
  async create(@Body() createUserDto: CreateUserDto) {
    const user = await this.userService.create(createUserDto);
    return {
      user,
      message: USER_MESSAGES.CREATED,
    };
  }

  @Permissions('users:list')
  @Get()
  @ApiOperation({ summary: USER_MESSAGES.FIND_ALL_SUMMARY })
  async findAll() {
    const users = await this.userService.findAll();
    return {
      users,
      message: USER_MESSAGES.FOUND_ALL,
    };
  }

  @Permissions('users:view')
  @Get(':id')
  @ApiOperation({ summary: USER_MESSAGES.FIND_ONE_SUMMARY })
  async findOne(@Param('id', ParseIntPipe) id: number) {
    const user = await this.userService.findOne(id);
    return {
      user,
      message: USER_MESSAGES.FOUND,
    };
  }

  @Permissions('users:update')
  @Put(':id')
  @ApiOperation({ summary: USER_MESSAGES.UPDATE_SUMMARY })
  async update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateUserDto: UpdateUserDto,
  ) {
    const user = await this.userService.update(id, updateUserDto);
    return {
      user,
      message: USER_MESSAGES.UPDATED,
    };
  }

  @Permissions('users:delete')
  @Delete(':id')
  @ApiOperation({ summary: USER_MESSAGES.DELETE_SUMMARY })
  async remove(@Param('id', ParseIntPipe) id: number) {
    await this.userService.remove(id);
    return { message: USER_MESSAGES.DELETED };
  }
}
