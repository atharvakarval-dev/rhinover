import { Response } from '@/config/http-api/http-api.d';
import { UserStatuses, UserRoles } from '@/constants/users';

export type OrganisationType = {
  id: number;
  name: string;
}

export type CurrentUserDetailFetchResponseType = {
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

export type FilterType = {
  query?: string;
  ownerId?: number;
  status?: UserStatuses;
}

export type UsersListRequestType = {
  take: number;
  skip: number;
  filter?: FilterType;
}

export type UserDetailType = {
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

export type UsersSearchRequestType = {
  query: string;
}

export type UserSearchedDetailType = {
    id: number;
    firstName: string;
    lastName: string;
    email: string;
}

export type UsersSearchResponseType = {
  users: UserSearchedDetailType[];
}

export type CreateUserRequestType = {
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

export type UpdateUserResponseType = Response<{}>;


export type UserDetailRequestType = {
  id: string | undefined;
}
