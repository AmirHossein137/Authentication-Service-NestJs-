import { Controller } from '@nestjs/common';
import { UsersService } from '../service/user.service';
import { ProfileService } from '../service/profile.service';

@Controller('users/profile')
export class ProfileController {
  constructor(private readonly profileService: ProfileService) {}
}
