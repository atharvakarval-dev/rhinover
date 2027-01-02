import { Expose } from 'class-transformer';
import { Column, Entity, OneToMany, Index } from 'typeorm';
import { Exclude } from 'class-transformer';
import { BaseEntity } from '../../../common/entities/base.entity';
import { UserOtp } from '../../auth/entities/user-otp.entity';
import { OrganizationUser } from 'src/modules/organizations/entities/organization-user.entity';

@Entity('users')
@Index('idx_users_email', ['email'])
export class User extends BaseEntity {
  @Column({ unique: true })
  email: string;

  @Column({ name: 'first_name' })
  @Expose()
  firstName: string;

  @Column({ name: 'last_name', nullable: true })
  @Expose()
  lastName: string;

  @Column({ name: 'country_code', default: '+91' })
  countryCode: string;

  @Column({ name: 'mobile_number', nullable: true })
  mobileNumber: string;

  @Exclude()
  @Column()
  password: string;

  @Exclude()
  @Column({ name: 'auth_version', type: 'int', default: 0 })
  authVersion: number;

  @Column({ name: 'is_verified', default: false })
  isVerified: boolean;

  @Column({ name: 'is_active', default: false })
  isActive: boolean;

  @Column({ name: 'calendly_pat', nullable: true })
  calendlyPat: string;

  @OneToMany(() => OrganizationUser, (orgUser) => orgUser.user, {
    cascade: true,
  })
  organizationUsers: OrganizationUser[];

  @OneToMany(() => UserOtp, (otp) => otp.user)
  otps: UserOtp[];

  get name(): string {
    return `${this.firstName} ${this.lastName}`.trim();
  }
}
