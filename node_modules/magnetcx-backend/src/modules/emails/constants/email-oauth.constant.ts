export const GOOGLE_OAUTH = {
    AUTH_URL: 'https://accounts.google.com/o/oauth2/v2/auth',
    TOKEN_URL: 'https://oauth2.googleapis.com/token',
    USER_INFO_URL: 'https://www.googleapis.com/oauth2/v3/userinfo',
    SCOPES: [
        'email',
        'profile',
        'https://mail.google.com/'
    ].join(' '),
} as const;

export const MICROSOFT_OAUTH = {
    AUTH_BASE_URL: 'https://login.microsoftonline.com',
    TOKEN_BASE_URL: 'https://login.microsoftonline.com',
    GRAPH_API_URL: 'https://graph.microsoft.com/v1.0/me',
    COMMON_TENANT: 'common',
    SCOPES: [
        'openid',
        'profile',
        'email',
        'offline_access',
        'User.Read',
        'Mail.Read',
        'Mail.ReadWrite',
        'Mail.Send'
    ].join(' '),
} as const;
