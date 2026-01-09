import { Controller, Post, Body, BadRequestException } from '@nestjs/common';
import { UsersService } from '../users/users.service';
import { signJwt } from '@sreel-3fa85f64-5717-4562-b3fc-2c963f66afa6/auth';
import { RoleName } from '@sreel-3fa85f64-5717-4562-b3fc-2c963f66afa6/data';

@Controller('auth')
export class AuthController {
  constructor(private usersService: UsersService) {}

  @Post('register')
  async register(@Body() body: { email: string; password: string; organizationId: string; displayName?: string }) {
    const existing = await this.usersService.findByEmail(body.email);
    if (existing) throw new BadRequestException('Email already exists');
    const u = await this.usersService.createUser(body.email, body.password, body.organizationId, body.displayName);
    // assign a default OWNER role to newly registered user so they can access their org
    try {
      await this.usersService.assignRole(u.id, RoleName.OWNER as any, body.organizationId);
    } catch (e) {
      // ignore role assign failures for now
    }
    return { id: u.id, email: u.email };
  }

  @Post('login')
  async login(@Body() body: { email: string; password: string }) {
    const user = await this.usersService.findByEmail(body.email);
    if (!user) throw new BadRequestException('Invalid credentials');
    const ok = await this.usersService.validatePassword(user, body.password);
    if (!ok) throw new BadRequestException('Invalid credentials');

    const roles = (user.roles || []).map((r: any) => (typeof r === 'string' ? r : r.role || r.name));
    const payload = { sub: user.id, email: user.email, roles, organizationId: user.organizationId };
    const token = signJwt(payload);
    return { accessToken: token, expiresIn: process.env.JWT_EXPIRATION || '1h' };
  }
}
