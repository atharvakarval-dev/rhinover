import {
  Injectable,
  BadRequestException,
  UnauthorizedException,
  NotFoundException,
  ForbiddenException,
  Logger,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { randomInt } from 'node:crypto';
import { DataSource, MoreThan, Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { User } from '../users/entities/user.entity';
import { RegisterDto } from './dto/register.dto';
import { EmailService } from '../../shared/email/email.service';
import { UserOtp } from './entities/user-otp.entity';
import { OtpType } from './enums/otp-type.enum';
import { VerifyEmailDto } from './dto/verify-email.dto';
import { LoginDto } from './dto/login.dto';
import { ChangePasswordDto } from './dto/change-password.dto';
import { ForgotPasswordDto } from './dto/forgot-password.dto';
import { ResetPasswordDto } from './dto/reset-password.dto';
import { ResendOtpDto } from './dto/resend-otp.dto';
import { OrganizationUser } from '../organizations/entities/organization-user.entity';
import { LoginResponseDto } from './dto/login.response.dto';
import { Auth } from 'src/common/enums/auth.enum';
import { CurrentUserContext } from 'src/common/interfaces/current-user-context.interface';
import { ClsService } from 'nestjs-cls';

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);
  private static readonly RESET_MESSAGE = 'If an account exists for that email, a reset code will be sent. Check your inbox and spam folder.';
  constructor(
    private readonly dataSource: DataSource,
    private jwtService: JwtService,
    private readonly cls: ClsService,
    private readonly emailService: EmailService,
    @InjectRepository(User)
    private userRepository: Repository<User>,
    @InjectRepository(UserOtp)
    private userOtpRepository: Repository<UserOtp>,
    @InjectRepository(OrganizationUser)
    private organizationUserRepository: Repository<OrganizationUser>,
  ) {}

  async register(register: RegisterDto) {
    let newUser;
    const existingUser = await this.userRepository.findOne({
      where: { email: register.email },
    });
    if (existingUser && existingUser.isVerified)
      throw new BadRequestException(
        'Email already exists. Please use different email to register.',
      );

    const hashedPassword = await bcrypt.hash(register.password, 10);
    const userParams = {
      ...register,
      password: hashedPassword,
      isVerified: true,
      isActive: true,
    };
    if (existingUser) {
      Object.assign(existingUser, userParams);
      await this.userRepository.save(existingUser);
    } else {
      newUser = this.userRepository.create(userParams);
      await this.userRepository.save(newUser);
    }

    const user = existingUser || newUser;
    const orgUsers = await this.organizationUserRepository.find({
      where: { userId: user.id },
    });
    const defaultOrg = orgUsers.find((ou) => ou.isDefault) || orgUsers[0];
    const token = this.jwtService.sign({
      id: user.id,
      authVersion: user.authVersion ?? 0,
      organizationId: defaultOrg?.organizationId,
    });

    return {
      message: 'Registration successful! Signing you in...',
      token,
    };
  }

  async verifyEmail(params: VerifyEmailDto) {
    const user = await this.userRepository.findOne({
      where: { email: params.email },
    });
    if (!user) throw new BadRequestException('Invalid Email or OTP.');
    if (user.isVerified)
      throw new BadRequestException('Email is already verified.');
    const userOtp = await this.userOtpRepository.findOne({
      where: {
        user: { id: user.id },
        type: OtpType.ACCOUNT_VERIFICATION,
        otpCode: params.otpCode,
        expiresAt: MoreThan(new Date()),
        isUsed: false,
      },
    });
    if (!userOtp) throw new BadRequestException('Invalid Email or OTP.');
    user.isVerified = true;
    user.isActive = true;
    userOtp.isUsed = true;
    await this.dataSource.transaction(async (manager) => {
      await manager.save(user);
      await manager.save(userOtp);
    });
    return {
      message:
        'Email verified successfully! You can now log in using your credentials.',
    };
  }

  async login(login: LoginDto): Promise<LoginResponseDto> {
    const user = await this.userRepository.findOne({
      where: { email: login.email },
      relations: ['organizationUsers'],
    });

    if (!user) throw new UnauthorizedException('Invalid credentials.');
    if (!user.isActive && user.isVerified)
      throw new UnauthorizedException(
        "Your account is deactivated. Please contact your organization's admin to reactivate it.",
      );

    const isMatch = await bcrypt.compare(login.password, user.password);
    if (!isMatch) throw new UnauthorizedException('Invalid credentials.');

    if (!user.isVerified || !user.isActive) {
      user.isVerified = true;
      user.isActive = true;
      await this.userRepository.save(user);
    }

    // Find default organization or set first one as default
    let orgUser = user.organizationUsers.find((orgUser) => orgUser.isDefault);

    if (!orgUser && user.organizationUsers.length > 0) {
      // Set first organization as default if none is set
      orgUser = user.organizationUsers[0];
      await this.organizationUserRepository.update(
        { userId: user.id, organizationId: orgUser.organizationId },
        { isDefault: true },
      );
    }

    const payload = { id: user.id, organizationId: orgUser?.organizationId, authVersion: user.authVersion ?? 0 };
    const token = this.jwtService.sign(payload);
    return { token };
  }

  async changePassword(params: ChangePasswordDto) {
    const currentUser = this.cls.get<CurrentUserContext>(Auth.CURRENT_USER);
    const user = await this.userRepository.findOne({
      where: { id: currentUser.id },
    });
    if (!user)
      throw new NotFoundException("Couldn't find your Rhinover Account.");

    const isMatch = await bcrypt.compare(params.password, user.password);
    if (!isMatch)
      throw new BadRequestException('Current password is incorrect.');

    const hashedPassword = await bcrypt.hash(params.newPassword, 10);
    user.password = hashedPassword;
    await this.userRepository.save(user);
    return { message: 'Password changed successfully.' };
  }

  async forgotPassword(params: ForgotPasswordDto) {
    // Respond consistently for existing and nonexistent accounts, including resend requests.
    const response = { message: AuthService.RESET_MESSAGE };
    const issued = await this.dataSource.transaction(async (manager) => {
      const users = manager.getRepository(User);
      const otps = manager.getRepository(UserOtp);
      const user = await users.findOne({
        where: { email: params.email.trim(), isActive: true },
        lock: { mode: 'pessimistic_write' },
      });
      if (!user) return null;

      const recent = await otps.find({
        where: {
          user: { id: user.id },
          type: OtpType.FORGOT_PASSWORD,
          createdAt: MoreThan(new Date(Date.now() - 60 * 60 * 1000)),
        },
        order: { createdAt: 'DESC', id: 'DESC' },
        take: 5,
      });
      if (recent.length >= 5 || (recent[0] && Date.now() - recent[0].createdAt.getTime() < 60_000)) {
        return null;
      }

      // A resend invalidates every older code for this account, even across instances.
      await otps.update({ user: { id: user.id }, type: OtpType.FORGOT_PASSWORD, isUsed: false }, { isUsed: true });
      const code = String(this.generateOtp());
      const otp = await otps.save(otps.create({
        user,
        type: OtpType.FORGOT_PASSWORD,
        otpCode: await bcrypt.hash(code, 10),
        expiresAt: new Date(Date.now() + 5 * 60 * 1000),
        isUsed: false,
        failedAttempts: 0,
      }));
      return { id: otp.id, email: user.email, code };
    });

    if (!issued) return response;
    const body = `
      <div style="font-family:Arial,sans-serif;max-width:480px;margin:auto;color:#173c32">
        <h2>Reset your Rhinover password</h2>
        <p>Enter this verification code on the password reset screen.</p>
        <div style="font-size:32px;font-weight:bold;letter-spacing:8px;padding:20px;background:#edf5f1;text-align:center">${issued.code}</div>
        <p>This code expires in 5 minutes and can only be used once. Do not share it with anyone.</p>
        <p>If you did not request a password reset, you can safely ignore this email.</p>
        <p>Rhinover Support</p>
      </div>`;
    try {
      const result = await this.emailService.sendEmail(
        issued.email, 'Your Rhinover password reset code', body,
      );
      if (!result || 'error' in result) throw new Error('Delivery failed');
    } catch {
      // Don't leave an undelivered code usable or expose SMTP errors/account existence.
      await this.userOtpRepository.update({ id: issued.id }, { isUsed: true });
      this.logger.warn('Password reset email could not be delivered.');
    }
    return response;
  }

  async resetPassword(params: ResetPasswordDto) {
    const success = await this.dataSource.transaction(async (manager) => {
      const users = manager.getRepository(User);
      const otps = manager.getRepository(UserOtp);
      const user = await users.findOne({
        where: { email: params.email.trim(), isActive: true },
        lock: { mode: 'pessimistic_write' },
      });
      if (!user) return false;

      const otp = await otps.findOne({
        where: { user: { id: user.id }, type: OtpType.FORGOT_PASSWORD, isUsed: false },
        order: { createdAt: 'DESC', id: 'DESC' },
      });
      if (!otp || otp.expiresAt <= new Date() || otp.failedAttempts >= 5) return false;
      // Legacy plaintext reset codes are deliberately no longer accepted.
      if (!otp.otpCode.startsWith('$2') || !(await bcrypt.compare(params.otpCode, otp.otpCode))) {
        otp.failedAttempts += 1;
        if (otp.failedAttempts >= 5) otp.isUsed = true;
        await otps.save(otp);
        return false;
      }

      user.password = await bcrypt.hash(params.newPassword, 10);
      user.authVersion = (user.authVersion ?? 0) + 1;
      await users.save(user);
      await otps.update({ user: { id: user.id }, type: OtpType.FORGOT_PASSWORD, isUsed: false }, { isUsed: true });
      return true;
    });
    // Throw after committing failed attempts, otherwise the counter would roll back.
    if (!success) throw new BadRequestException('Invalid or expired code. Request a new code if needed.');
    return { message: 'Password reset successfully. Sign in with your new password.' };
  }

  async createOtp(user: User, type: OtpType) {
    const userOtp = new UserOtp();
    userOtp.user = user;
    userOtp.type = type;
    userOtp.otpCode = this.generateOtp().toString();
    userOtp.expiresAt = new Date(Date.now() + 5 * 60 * 1000);
    return this.userOtpRepository.save(userOtp);
  }

  async resendOtp(params: ResendOtpDto) {
    if (params.type === OtpType.FORGOT_PASSWORD) return this.forgotPassword(params);
    const user = await this.userRepository.findOne({
      where: { email: params.email },
    });
    if (!user)
      throw new NotFoundException("Couldn't find your Rhinover Account.");

    // Validate params.type strictly against OtpType enum
    if (!Object.values(OtpType).includes(params.type)) {
      throw new BadRequestException('Invalid OTP type provided.');
    }

    if (user.isVerified) throw new BadRequestException('Email is already verified.');
    const otp = await this.createOtp(user, OtpType.ACCOUNT_VERIFICATION);
    const body = `<p>Verify your Rhinover account with code <strong>${otp.otpCode}</strong>. It expires in 5 minutes.</p>`;
    await this.emailService.sendEmail(user.email, 'Rhinover - Verify your account', body);

    return {
      message: 'OTP has been resent successfully. Please check your email.',
    };
  }

  async switchOrganization(organizationId: number) {
    const currentUser = this.cls.get<CurrentUserContext>(Auth.CURRENT_USER);
    const organizationUser = await this.organizationUserRepository.findOne({
      where: {
        userId: currentUser.id,
        organizationId,
      },
      relations: ['organization'],
    });

    if (!organizationUser)
      throw new ForbiddenException(
        'You are not a member of this organization.',
      );

    const payload = { id: currentUser.id, organizationId, authVersion: currentUser.authVersion ?? 0 };
    const token = this.jwtService.sign(payload);
    return { token };
  }

  generateOtp(): number {
    return randomInt(100000, 1000000);
  }
}
