export enum UserStatuses {
    ACTIVE = 'Active',
    INACTIVE = 'InActive'
}

export enum UserRoles {
    ADMIN = 'Admin',
    MEMBER = 'Member'
}

export const USER_ROLE_OPTIONS = [
    { label: 'Admin', value: UserRoles.ADMIN },
    { label: 'Member', value: UserRoles.MEMBER },
];

export const USER_DEFAULT_ROLE_OPTION = [
    { label: 'Member', value: UserRoles.MEMBER },
];

export const UserStatusList = [
    { label: 'Active', value: true },
    { label: 'In Active', value: false },
]