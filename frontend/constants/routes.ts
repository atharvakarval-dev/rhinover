export const ROUTES = {
    PLAYGROUND: {
        url: '/',
        breadcrumbLabel: 'Home',
        access: {
            public: true,
        },
    },
    LOGIN: {
        url: '/login',
        breadcrumbLabel: 'Login',
        access: {
            public: true,
        },
    },
    REGISTER: {
        url: '/register',
        breadcrumbLabel: 'Register',
        access: {
            public: true,
        },
    },
    FORGOT_PASSWORD: {
        url: '/forgot-password',
        breadcrumbLabel: 'Forgot Password',
        access: {
            public: true,
        },
    },
    RESET_PASSWORD: {
        url: '/reset-password',
        breadcrumbLabel: 'Reset Password',
        access: {
            public: true,
        },
    },
    VERIFY_EMAIL: {
        url: '/verify-email',
        breadcrumbLabel: 'Verify Email',
        access: {
            public: true,
        },
    },
    LEADS: {
        url: '/leads',
        breadcrumbLabel: 'Leads',
        access: {
            public: true,
        },
    },
    LEAD_DETAIL: {
        url: (id: string) => `/leads/${id}`,
        breadcrumbLabel: 'Lead Detail',
        access: {
            public: true,
        },
    },
    DEALS: {
        url: '/deals',
        breadcrumbLabel: 'Deals',
        access: {
            public: true,
        },
    },
    CALL_LOGS: {
        url: '/call-logs',
        breadcrumbLabel: 'Call Logs',
        access: {
            public: true,
        },
    },
    PRODUCTS: {
        url: '/products',
        breadcrumbLabel: 'Products',
        access: {
            public: true,
        },
    },
    DEAL_DETAIL: {
        url: '/deals/:id',
        breadcrumbLabel: 'Detail',
        access: {
            public: true,
        },
    },
    CONTACTS: {
        url: '/contacts',
        breadcrumbLabel: 'Contacts',
        access: {
            public: true,
        },
    },
    PIPELINES: {
        url: '/pipelines',
        breadcrumbLabel: 'Pipelines',
        access: {
            public: true,
        },
    },
    PIPELINE_DETAIL: {
        url: (id: string) => `/pipelines/${id}`,
        breadcrumbLabel: 'Pipeline Detail',
        access: {

        }
    },
    COMPANIES: {
        url: '/companies',
        breadcrumbLabel: 'Companies',
        access: {
            public: true,
        },
    },
    COMPANY_DETAIL: {
        url: (id: string) => `/companies/${id}`,
        breadcrumbLabel: 'Companies',
        access: {
            public: true,
        },
    },
    CONTACT_DETAIL: {
        url: (id: string) => `/contacts/${id}`,
        breadcrumbLabel: 'Contact',
        access: {
            public: true,
        },
    },
    DASHBOARD: {
        url: '/dashboard',
        breadcrumbLabel: 'Dashboard',
        access: {
            public: true,
        },
    },
    NURTURE_QUEUE: {
        url: '/nurture-queue',
        breadcrumbLabel: 'Nurture Queue',
        access: {
            public: true,
        },
    },
    USERS: {
        url: '/users',
        breadcrumbLabel: 'Users',
        access: {
            public: true,
        },
    },
    TASKS: {
        url: '/tasks',
        breadcrumbLabel: 'Tasks',
        access: {
            public: true,
        },
    },
    FORMS: {
        url: '/forms',
        breadcrumbLabel: 'Forms',
        access: {
            public: true,
        },
    },
    SETTINGS: {
        url: '/settings',
        breadcrumbLabel: 'Settings',
        access: {
            public: true,
        },
    },
    SETTINGS_INTEGRATIONS: {
        url: '/settings/integrations',
        breadcrumbLabel: 'Integrations Settings',
        access: {
            public: true,
        },
    },
    SETTINGS_EMAIL: {
        url: '/settings/email',
        breadcrumbLabel: 'Email Inboxes',
        access: {
            public: true,
        },
    },
    SETTINGS_AI: {
        url: '/settings/ai',
        breadcrumbLabel: 'AI & Copilot Settings',
        access: {
            public: true,
        },
    },
    BARNEY: {
        url: '/barney',
        breadcrumbLabel: 'Barney',
        access: {
            public: true,
        },
    },
    OUTBOUND_AGENT: {
        url: '/barney',
        breadcrumbLabel: 'Barney',
        access: {
            public: true,
        },
    },
    AGENT_BUILDER: {
        url: '/agent/builder',
        breadcrumbLabel: 'Agent Studio',
        access: {
            public: true,
        },
    },
    SETTINGS_BILLING: {
        url: '/settings/billing',
        breadcrumbLabel: 'Billing & Subscriptions',
        access: {
            public: true,
        },
    },
    SELECT_PLAN: {
        url: '/select-plan',
        breadcrumbLabel: 'Select Plan',
        access: {
            public: false,
        },
    },
    ADMIN: {
        url: '/admin',
        breadcrumbLabel: 'Admin Console',
        access: {
            public: false,
        },
    },
}