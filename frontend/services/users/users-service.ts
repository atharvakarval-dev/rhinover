import { apiEndpoints } from "@/constants/api-endpoints";
import handleRequest from "@/services/api-service";

import {
  CreateUserRequestType,
  CreateUserResponseType,
  CurrentUserDetailFetchResponseType,
  UpdateUserRequestType,
  UpdateUserResponseType,
  UserDetailRequestType,
  UserDetailType,
  UsersListRequestType,
  UsersListResponseType,
  UsersSearchRequestType,
  UsersSearchResponseType,
} from "./iusers-service";

export const userProfileFetchService =
  (): Promise<CurrentUserDetailFetchResponseType> =>
    handleRequest("get", `${apiEndpoints.users}/me`);

export const usersListService = (
  parameter: UsersListRequestType,
): Promise<UsersListResponseType> =>
  handleRequest("get", apiEndpoints.users, parameter);

export const usersSearchService = (
  parameter: UsersSearchRequestType,
): Promise<UsersSearchResponseType> =>
  handleRequest("get", apiEndpoints.usersSearch, parameter);

export const createUserService = (
  parameter: CreateUserRequestType,
): Promise<CreateUserResponseType> =>
  handleRequest("post", apiEndpoints.users, parameter);

export const updateUserService = ({
  id,
  ...parameter
}: UpdateUserRequestType): Promise<UpdateUserResponseType> =>
  handleRequest("put", `${apiEndpoints.users}/${id}`, parameter);

export const fetchUsereDetailService = (
  parameter: UserDetailRequestType,
): Promise<UserDetailType> =>
  handleRequest("get", `${apiEndpoints.users}/${parameter.id}`);
