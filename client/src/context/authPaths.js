const PATHS = {
  student: { login: '/student/login', dashboard: '/student/dashboard' },
  teacher: { login: '/instructor/login', dashboard: '/teacher/dashboard' },
  admin: { login: '/admin/login', dashboard: '/admin/dashboard' },
};

export const loginPath = (role) => PATHS[role]?.login ?? '/';

export const dashboardPath = (role) => PATHS[role]?.dashboard ?? '/';

/** Where to go after login: the page that asked for it, unless it belongs to another role. */
export function afterLoginPath(role, from) {
  if (!from?.pathname) return dashboardPath(role);

  const area = from.pathname.split('/')[1];
  if (area in PATHS && area !== role) return dashboardPath(role);
  return `${from.pathname}${from.search ?? ''}${from.hash ?? ''}`;
}
