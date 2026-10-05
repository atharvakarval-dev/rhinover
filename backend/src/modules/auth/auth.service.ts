import {
  Injectable,
  BadRequestException,
  UnauthorizedException,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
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
  ) { }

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
      isVerified: false,
      isActive: false,
    };
    if (existingUser) {
      Object.assign(existingUser, userParams);
      await this.userRepository.save(existingUser);
    } else {
      newUser = this.userRepository.create(userParams);
      await this.userRepository.save(newUser);
    }

    // Create and send OTP for email verification
    const user = existingUser || newUser;
    const otp = await this.createOtp(user, OtpType.ACCOUNT_VERIFICATION);
    const body = `
            Hi ${user.firstName},
            <br/><br/>
            Thank you for registering with us. 
            <br/><br/>
            ${otp.otpCode} is the OTP to verify your account.
            <br/><br/>
            Thanks & Regards,
            <br/>
            Rhinover Team
        `;
    void this.emailService.sendEmail(
      user.email,
      'Rhinover - Verify your account',
      body,
    );

    return {
      message:
        'Registration successful! We have sent an OTP to your email. Please verify your account.',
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
    if (!user.isVerified)
      throw new UnauthorizedException(
        'Please verify your email before logging in.',
      );
    if (!user.isActive)
      throw new UnauthorizedException(
        "Your account is deactivated. Please contact your organization's admin to reactivate it.",
      );

    const isMatch = await bcrypt.compare(login.password, user.password);
    if (!isMatch) throw new UnauthorizedException('Invalid credentials.');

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

    const payload = { id: user.id, organizationId: orgUser?.organizationId };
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
    const user = await this.userRepository.findOne({
      where: { email: params.email },
    });
    if (!user)
      throw new NotFoundException("Couldn't find your Rhinover Account.");

    const otp = await this.createOtp(user, OtpType.FORGOT_PASSWORD);
    const body = `
            Hi ${user.firstName},
            <br/><br/>
            We received a request to reset your account password.
            <br/><br/>
            ${otp.otpCode} is the OTP to reset your account password.
            <br/><br/>
            Thanks & Regards,
            <br/>
            Rhinover Team
        `;
    void this.emailService.sendEmail(
      user.email,
      'Rhinover - OTP for Resetting Your Password',
      body,
    );

    return {
      message:
        'We just sent you an OTP. Check your email to reset your account password.',
    };
  }

  async resetPassword(params: ResetPasswordDto) {
    const userOtp = await this.userOtpRepository.findOne({
      where: {
        user: { email: params.email },
        type: OtpType.FORGOT_PASSWORD,
        otpCode: params.otpCode,
        expiresAt: MoreThan(new Date()),
        isUsed: false,
      },
      relations: ['user'],
    });
    if (!userOtp) throw new BadRequestException('Invalid Email or OTP.');

    const user = userOtp.user;
    const hashedPassword = await bcrypt.hash(params.newPassword, 10);
    user.password = hashedPassword;
    userOtp.isUsed = true;
    await this.dataSource.transaction(async (manager) => {
      await manager.save(user);
      await manager.save(userOtp);
    });

    return { message: 'Password has been reset successfully.' };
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
    const user = await this.userRepository.findOne({
      where: { email: params.email },
    });
    if (!user)
      throw new NotFoundException("Couldn't find your Rhinover Account.");

    // Validate params.type strictly against OtpType enum
    if (!Object.values(OtpType).includes(params.type)) {
      throw new BadRequestException('Invalid OTP type provided.');
    }

    if (params.type === OtpType.ACCOUNT_VERIFICATION && user.isVerified) {
      throw new BadRequestException('Email is already verified.');
    }

    const otp = await this.createOtp(user, params.type);

    let subject: string;
    let body: string;

    if (params.type === OtpType.ACCOUNT_VERIFICATION) {
      subject = 'Rhinover - Verify your account';
      body = `
                Hi ${user.firstName},
                <br/><br/>
                Thank you for registering with us. 
                <br/><br/>
                ${otp.otpCode} is the OTP to verify your account.
                <br/><br/>
                Thanks & Regards,
                <br/>
                Rhinover Team
            `;
    } else {
      subject = 'Rhinover - OTP for Resetting Your Password';
      body = `
                Hi ${user.firstName},
                <br/><br/>
                We received a request to reset your account password.
                <br/><br/>
                ${otp.otpCode} is the OTP to reset your account password.
                <br/><br/>
                Thanks & Regards,
                <br/>
                Rhinover Team
            `;
    }

    void this.emailService.sendEmail(user.email, subject, body);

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

    const payload = { id: currentUser.id, organizationId };
    const token = this.jwtService.sign(payload);
    return { token };
  }

  generateOtp(): number {
    return Math.floor(100000 + Math.random() * 900000);
  }
}
