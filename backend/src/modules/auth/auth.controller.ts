import { Controller, Post, Body, UseGuards, Request, HttpCode } from '@nestjs/common';
import { AuthService } from './auth.service';
import { JwtAuthGuard } from './jwt-auth.guard';
import { RegisterDto } from './dto/register.dto';
import { VerifyEmailDto } from './dto/verify-email.dto';
import { LoginDto } from './dto/login.dto';
import { ChangePasswordDto } from './dto/change-password.dto';
import { ForgotPasswordDto } from './dto/forgot-password.dto';
import { ResetPasswordDto } from './dto/reset-password.dto';
import { ResendOtpDto } from './dto/resend-otp.dto';
import { SwitchOrganizationDto } from './dto/switch-organization.dto';
import { plainToInstance } from 'class-transformer';
import { LoginResponseDto } from './dto/login.response.dto';
import { RegisterResponseDto } from './dto/register.response.dto';
import { VerifyEmailResponseDto } from './dto/verify-email.response.dto';
import { ChangePasswordResponseDto } from './dto/change-password.response.dto';
import { ForgotPasswordResponseDto } from './dto/forgot-password.response.dto';
import { ResetPasswordResponseDto } from './dto/reset-password.response.dto';
import { ResendOtpResponseDto } from './dto/resend-otp.response.dto';
import { SwitchOrganizationResponseDto } from './dto/switch-organization.response.dto';

@Controller('auth')
export class AuthController {
    constructor(private authService: AuthService) { }

    @Post('register')
    async register(@Body() body: RegisterDto) {
        const registerResponse = await this.authService.register(body);
        return plainToInstance(RegisterResponseDto, registerResponse);
    }

    @Post('verify-email')
    @HttpCode(200)
    async verifyEmail(@Body() body: VerifyEmailDto) {
        const verifyEmailResponse = await this.authService.verifyEmail(body);
        return plainToInstance(VerifyEmailResponseDto, verifyEmailResponse);
    }

    @Post('login')
    @HttpCode(200)
    async login(@Body() body: LoginDto) {
        const loginResponse = await this.authService.login(body);
        return plainToInstance(LoginResponseDto, loginResponse);
    }

    @UseGuards(JwtAuthGuard)
    @Post('change-password')
    @HttpCode(200)
    async changePassword(
        @Body() body: ChangePasswordDto,
    ) {
        const changePasswordResponse = await this.authService.changePassword(body);
        return plainToInstance(ChangePasswordResponseDto, changePasswordResponse);
    }

    @Post('forgot-password')
    @HttpCode(200)
    async forgotPassword(@Body() body: ForgotPasswordDto) {
        const forgotPasswordResponse = await this.authService.forgotPassword(body);
        return plainToInstance(ForgotPasswordResponseDto, forgotPasswordResponse);
    }

    @Post('reset-password')
    @HttpCode(200)
    async resetPassword(@Body() body: ResetPasswordDto) {
        const resetPasswordResponse = await this.authService.resetPassword(body);
        return plainToInstance(ResetPasswordResponseDto, resetPasswordResponse);
    }

    @Post('resend-otp')
    @HttpCode(200)
    async resendOtp(@Body() body: ResendOtpDto) {
        const resendOtpResponse = await this.authService.resendOtp(body);
        return plainToInstance(ResendOtpResponseDto, resendOtpResponse);
    }

    @UseGuards(JwtAuthGuard)
    @Post('switch-organization')
    @HttpCode(200)
    async switchOrganization(
        @Body() body: SwitchOrganizationDto,
    ) {
        const switchOrganizationResponse = await this.authService.switchOrganization(body.organizationId);
        return plainToInstance(SwitchOrganizationResponseDto, switchOrganizationResponse);
    }
}