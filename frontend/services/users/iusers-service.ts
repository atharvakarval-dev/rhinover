import { Response } from '@/config/http-api/http-api.d';
import { UserStatuses, UserRoles } from '@/constants/users';

export interface OrganisationType {
  id: number;
  name: string;
}

export interface CurrentUserDetailFetchResponseType {
  id: number;
  email: string;
  firstName: string;
  lastName: string;
  countryCode: string;
  mobileNumber: string;
  calendlyPat?: string;
  avatar?: string;
  organizations: OrganisationType[];
}

export interface FilterType {
  query?: string;
  ownerId?: number;
  status?: UserStatuses;
}

export interface UsersListRequestType {
  take: number;
  skip: number;
  filter?: FilterType;
}

export interface UserDetailType {
    id: number;
    firstName: string;
    lastName: string;
    email: string;
    mobileNumber: string;
    countryCode: string;
    role: UserRoles;
    createdAt: string;
    isActive: boolean;
}

export type UsersListResponseType = Response<{
  users: UserDetailType[];
  total: number;
}>;

export interface UsersSearchRequestType {
  query: string;
}

export interface UserSearchedDetailType {
    id: number;
    firstName: string;
    lastName: string;
    email: string;
}

export interface UsersSearchResponseType {
  users: UserSearchedDetailType[];
}

export interface CreateUserRequestType {
    firstName: string;
    lastName?: string;
    email: string;
    role: UserRoles;
    mobileNumber?: string;
}

export type CreateUserResponseType = Response<{
    firstName: string;
    lastName?: string;
    email: string;
    role: UserRoles;
    mobileNumber?: string;
}>;

export interface UpdateUserRequestType {
    id: number;
    firstName?: string;
    lastName?: string;
    role?: UserRoles;
    mobileNumber?: string;
    isActive?: boolean;
    calendlyPat?: string;
}

export type UpdateUserResponseType = Response<Record<string, unknown>>;

export interface UserDetailRequestType {
  id: string | undefined;
}

