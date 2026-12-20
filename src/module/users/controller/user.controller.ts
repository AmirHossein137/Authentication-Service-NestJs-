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

@ApiBearerAuth()
@ApiTags('users')
@Controller('users')
export class UserController {
  constructor(private readonly userService: UsersService) {}

  @Post()
  @ApiOperation({ summary: 'ایجاد کاربر' })
  async create(@Body() createUserDto: CreateUserDto) {
    const user = await this.userService.create(createUserDto);
    return {
      user,
      message: USER_MESSAGES.CREATED,
    };
  }

  @Get()
  @ApiOperation({ summary: 'دریافت همه کاربران' })
  async findAll() {
    const users = await this.userService.findAll();
    return {
      users,
      message: USER_MESSAGES.FOUND_ALL,
    };
  }

  @Get(':id')
  @ApiOperation({ summary: 'دریافت کاربر' })
  async findOne(@Param('id', ParseIntPipe) id: number) {
    const user = await this.userService.findOne(id);
    return {
      user,
      message: USER_MESSAGES.FOUND,
    };
  }

  @Put(':id')
  @ApiOperation({ summary: 'بروزرسانی کاربر' })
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

  @Delete(':id')
  @ApiOperation({ summary: 'حذف کاربر' })
  async remove(@Param('id', ParseIntPipe) id: number) {
    await this.userService.remove(id);
    return { message: USER_MESSAGES.DELETED };
  }
}
