import { Module } from '@nestjs/common';
import { User } from './entities/user.entity';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ProfileController } from './controller/profile.controller';
import { UserController } from './controller/user.controller';
import { UsersService } from './service/user.service';
import { ProfileService } from './service/profile.service';
import { Profile } from './entities/profile.entity';
@Module({
  imports: [TypeOrmModule.forFeature([User, Profile])],
  controllers: [UserController, ProfileController],
  providers: [UsersService, ProfileService],
})
export class UsersModule {}
