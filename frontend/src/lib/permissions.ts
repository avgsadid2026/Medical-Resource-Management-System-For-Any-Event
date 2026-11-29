import type { UserRole } from '@/types/emrms';

export const ROLE_LABELS: Record<UserRole, string> = {
  SUPER_ADMIN: 'Super Admin',
  MEDICAL_ADMIN: 'Medical Admin',
  DOCTOR: 'Doctor',
  NURSE: 'Nurse',
  DISPATCHER: 'Dispatcher',
  VOLUNTEER: 'Volunteer',
};

export interface NavItem {
  label: string;
  path: string;
  icon: string;
  section:
    | 'MAIN'
    | 'TEAM & PATIENTS'
    | 'SUPPLIES & VEHICLES'
    | 'ADMIN & REPORTS';
  allowedRoles: UserRole[];
  showAlertBadge?: boolean;
}

const ALL_ROLES: UserRole[] = [
  'SUPER_ADMIN',
  'MEDICAL_ADMIN',
  'DOCTOR',
  'NURSE',
  'DISPATCHER',
  'VOLUNTEER',
];

const STAFF_ROLES: UserRole[] = [
  'SUPER_ADMIN',
  'MEDICAL_ADMIN',
  'DOCTOR',
  'NURSE',
  'DISPATCHER',
];

const CLINICAL_ROLES: UserRole[] = [
  'SUPER_ADMIN',
  'MEDICAL_ADMIN',
  'DOCTOR',
  'NURSE',
];

const GOVERNANCE_ROLES: UserRole[] = ['SUPER_ADMIN', 'MEDICAL_ADMIN'];

export const NAV_ITEMS: NavItem[] = [
  {
    label: 'Dashboard',
    path: '/dashboard',
    icon: 'grid_view',
    section: 'MAIN',
    allowedRoles: ALL_ROLES,
  },
  {
    label: 'Notice Board',
    path: '/notices',
    icon: 'campaign',
    section: 'MAIN',
    allowedRoles: ALL_ROLES,
  },
  {
    label: 'Emergency Alerts',
    path: '/alerts',
    icon: 'warning',
    section: 'MAIN',
    allowedRoles: STAFF_ROLES,
    showAlertBadge: true,
  },
  {
    label: 'Incidents',
    path: '/incidents',
    icon: 'assignment_late',
    section: 'MAIN',
    allowedRoles: ALL_ROLES,
  },
  {
    label: 'Doctors',
    path: '/doctors',
    icon: 'stethoscope',
    section: 'TEAM & PATIENTS',
    allowedRoles: STAFF_ROLES,
  },
  {
    label: 'Nurses',
    path: '/nurses',
    icon: 'group',
    section: 'TEAM & PATIENTS',
    allowedRoles: STAFF_ROLES,
  },
  {
    label: 'Patients',
    path: '/patients',
    icon: 'account_circle',
    section: 'TEAM & PATIENTS',
    allowedRoles: CLINICAL_ROLES,
  },
  {
    label: 'Medicines',
    path: '/medicines',
    icon: 'medication',
    section: 'SUPPLIES & VEHICLES',
    allowedRoles: STAFF_ROLES,
  },
  {
    label: 'Equipment',
    path: '/equipment',
    icon: 'medical_services',
    section: 'SUPPLIES & VEHICLES',
    allowedRoles: STAFF_ROLES,
  },
  {
    label: 'Ambulances',
    path: '/ambulances',
    icon: 'airport_shuttle',
    section: 'SUPPLIES & VEHICLES',
    allowedRoles: STAFF_ROLES,
  },
  {
    label: 'Reports',
    path: '/reports',
    icon: 'analytics',
    section: 'ADMIN & REPORTS',
    allowedRoles: STAFF_ROLES,
  },
  {
    label: 'Activity History',
    path: '/audit-logs',
    icon: 'history',
    section: 'ADMIN & REPORTS',
    allowedRoles: GOVERNANCE_ROLES,
  },
  {
    label: 'Users & Roles',
    path: '/users',
    icon: 'admin_panel_settings',
    section: 'ADMIN & REPORTS',
    allowedRoles: GOVERNANCE_ROLES,
  },
  {
    label: 'Settings',
    path: '/settings',
    icon: 'tune',
    section: 'ADMIN & REPORTS',
    allowedRoles: GOVERNANCE_ROLES,
  },
];

export function hasRole(role: UserRole | undefined, allowed: UserRole[]): boolean {
  if (!role) return false;
  return allowed.includes(role);
}
