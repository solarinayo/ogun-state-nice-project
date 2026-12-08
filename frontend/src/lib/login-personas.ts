export type LoginPersona = 'admin' | 'customer' | 'vendor';

export interface LoginPersonaConfig {
  id: LoginPersona;
  title: string;
  subtitle: string;
  panelTitle: string;
  path: string;
  defaultEmail: string;
  /** Shown under the form in development / demo setups. */
  demoPasswordEnvKey: string;
  defaultDemoPassword: string;
  registerPath?: string;
}

export const LOGIN_PERSONAS: Record<LoginPersona, LoginPersonaConfig> = {
  admin: {
    id: 'admin',
    title: 'Admin sign in',
    subtitle: 'Approve users, listings and cluster operations.',
    panelTitle: 'Operations console for the Ogun cluster marketplace.',
    path: '/login/admin',
    defaultEmail: 'admin@nice.demo',
    demoPasswordEnvKey: 'DEMO_ADMIN_PASSWORD',
    defaultDemoPassword: 'NiceAdmin1!',
  },
  customer: {
    id: 'customer',
    title: 'Customer sign in',
    subtitle: 'Rent equipment and buy raw materials with one account.',
    panelTitle: 'Search, book equipment and request material quotes.',
    path: '/login/customer',
    defaultEmail: 'customer@nice.demo',
    demoPasswordEnvKey: 'DEMO_CUSTOMER_PASSWORD',
    defaultDemoPassword: 'NiceCustomer1!',
    registerPath: '/register',
  },
  vendor: {
    id: 'vendor',
    title: 'Vendor sign in',
    subtitle: 'For equipment owners and material suppliers.',
    panelTitle: 'Manage listings, bookings and enquiries.',
    path: '/login/vendor',
    defaultEmail: 'vendor@nice.demo',
    demoPasswordEnvKey: 'DEMO_VENDOR_PASSWORD',
    defaultDemoPassword: 'NiceVendor1!',
    registerPath: '/register',
  },
};

export const LOGIN_PERSONA_LIST = Object.values(LOGIN_PERSONAS);