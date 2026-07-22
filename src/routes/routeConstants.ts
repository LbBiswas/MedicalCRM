export const AppRoute = {
  Root: '/',
  Login: '/login',
  Dashboard: '/dashboard',
  AccessDenied: '/403',
  NotFound: '/404',
} as const;

export type AppRouteValue = (typeof AppRoute)[keyof typeof AppRoute];
