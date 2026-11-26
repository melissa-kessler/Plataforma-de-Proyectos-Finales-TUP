import {
  Body,
  Controller,
  ForbiddenException,
  Get,
  HttpCode,
  Post,
  UnauthorizedException,
} from '@nestjs/common';
import { CurrentUser, Public, TokenService } from '@nestjs/authentication';
import { Can } from '@nestjs/authorization';
import { CreateUserDto } from '../users/dto/create-user.dto';
import { CredentialsService } from './credentials.service';
import { SignInDto } from './dto/sign-in.dto';
import { type User, UserStatus } from '../users/entities/user.entity';
import { RefreshTokenDto } from './dto/refresh.token.dto';

@Controller('auth')
export class AuthController {
  constructor(
    private readonly credentialsService: CredentialsService,
    private readonly tokenService: TokenService,
  ) {}

  @Public()
  @Post('sign-up')
  async signUp(@Body() createUserDto: CreateUserDto) {
    const user = await this.credentialsService.register(createUserDto);
    return {
      message: 'Cuenta creada. Quedó pendiente de aprobación.',
      user,
    };
  }

  @Public()
  @Post('sign-in')
  @HttpCode(200)
  async signIn(@Body() signInDto: SignInDto) {
    const user = await this.credentialsService.verify(
      signInDto.email,
      signInDto.password,
    );

    if (!user) {
      throw new UnauthorizedException('Credenciales inválidas');
    }

    if (user.status === UserStatus.PENDING) {
      throw new ForbiddenException(
        'Tu cuenta todavía está pendiente de aprobación por un administrador',
      );
    }

    if (user.status === UserStatus.SUSPENDED) {
      throw new ForbiddenException(
        'Tu cuenta está suspendida. Contacta a un administrador para más información',
      );
    }

    const tokens = await this.tokenService.issue(user.id, {
      method: 'password',
      claims: { amr: ['pwd'] },
    });

    return { ...tokens, user };
  }

  @Get('me')
  @Can.Anyone()
  me(@CurrentUser() user: Omit<User, 'password'>) {
    return user;
  }

  @Public()
  @Post('refresh')
  @HttpCode(200)
  async refresh(@Body() refreshTokenDto: RefreshTokenDto) {
    return this.tokenService.refresh(refreshTokenDto.refreshToken);
  }

  @Public()
  @Post('revoke')
  @HttpCode(204)
  async revoke(@Body() refreshTokenDto: RefreshTokenDto) {
    await this.tokenService.revoke(refreshTokenDto.refreshToken);
  }
}
