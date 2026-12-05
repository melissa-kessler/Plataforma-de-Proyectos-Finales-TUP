import {
  Body,
  Controller,
  ForbiddenException,
  Get,
  HttpCode,
  HttpStatus,
  Post,
  UnauthorizedException,
} from '@nestjs/common';
import { CurrentUser, Public, TokenService } from '@nestjs/authentication';
import { Can } from '@nestjs/authorization';
import { CredentialsService } from './credentials.service';
import { SignInDto } from './dto/sign-in.dto';
import { type SafeUser, UserStatus } from '../users/entities/user.entity';
import { RefreshTokenDto } from './dto/refresh-token.dto';
import { SignUpDto } from './dto/sign-up.dto';

@Controller('auth')
export class AuthController {
  constructor(
    private readonly credentialsService: CredentialsService,
    private readonly tokenService: TokenService,
  ) {}

  @Public()
  @Post('sign-up')
  @HttpCode(HttpStatus.CREATED)
  async signUp(
    @Body() signUpDto: SignUpDto,
  ): Promise<{ message: string; user: SafeUser }> {
    const user = await this.credentialsService.register(signUpDto);
    return {
      message: 'Cuenta creada. Queda pendiente de aprobación.',
      user,
    };
  }

  @Public()
  @Post('sign-in')
  @HttpCode(HttpStatus.OK)
  async signIn(
    @Body() signInDto: SignInDto,
  ): Promise<{ accessToken: string; refreshToken: string; user: SafeUser }> {
    const user = await this.credentialsService.verify(
      signInDto.email,
      signInDto.password,
    );

    if (!user) {
      throw new UnauthorizedException('Credenciales inválidas');
    }

    if (user.status !== UserStatus.ACTIVE) {
      if (user.status === UserStatus.PENDING) {
        throw new ForbiddenException(
          'Tu cuenta todavía está pendiente de aprobación por un administrador',
        );
      }

      if (user.status === UserStatus.SUSPENDED) {
        throw new ForbiddenException('Tu cuenta está suspendida.');
      }

      throw new ForbiddenException('Tu cuenta no está habilitada.');
    }

    const tokens = await this.tokenService.issue(user.id, {
      method: 'password',
      claims: { amr: ['pwd'] },
    });

    return { ...tokens, user };
  }

  @Get('me')
  @Can.Anyone()
  me(@CurrentUser() user: SafeUser): SafeUser {
    return user;
  }

  @Public()
  @Post('refresh')
  @HttpCode(HttpStatus.OK)
  refresh(@Body() refreshTokenDto: RefreshTokenDto) {
    return this.tokenService.refresh(refreshTokenDto.refreshToken);
  }

  @Public()
  @Post('revoke')
  @HttpCode(HttpStatus.NO_CONTENT)
  async revoke(@Body() refreshTokenDto: RefreshTokenDto) {
    await this.tokenService.revoke(refreshTokenDto.refreshToken);
  }
}
