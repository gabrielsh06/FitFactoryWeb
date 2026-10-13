import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

/**
 * Guard para proteger rutas autenticadas:
 * - Permite acceso si el usuario está autenticado.
 * - Redirige a /login con redirectUrl si no hay sesión activa.
 */
export const authGuard: CanActivateFn = (route, state) => {
  const authService = inject(AuthService);
  const router = inject(Router);

  if (authService.isAuthenticated()) {
    return true;
  }

  return router.createUrlTree(['/login'], {
    queryParams: { returnUrl: state.url },
  });
};

/**
 * Guard para proteger rutas exclusivas de administración:
 * - Exige autenticación y el rol real ROLE_ADMIN.
 * - Si no está autenticado, envía a /login.
 * - Si está autenticado pero no tiene ROLE_ADMIN (e.g. ROLE_CLIENTE o ROLE_ENTRENADOR),
 *   deniega el acceso y redirige con mensaje explicativo.
 */
export const adminGuard: CanActivateFn = (route, state) => {
  const authService = inject(AuthService);
  const router = inject(Router);

  if (!authService.isAuthenticated()) {
    return router.createUrlTree(['/login'], {
      queryParams: { returnUrl: state.url },
    });
  }

  if (authService.isAdmin()) {
    return true;
  }

  // Usuario autenticado pero sin rol ROLE_ADMIN
  return router.createUrlTree(['/login'], {
    queryParams: { error: 'unauthorized_role' },
  });
};

/**
 * Guard para páginas públicas (como /login):
 * - Si el usuario ya está autenticado como ADMIN, lo redirige al dashboard.
 */
export const publicGuard: CanActivateFn = () => {
  const authService = inject(AuthService);
  const router = inject(Router);

  if (authService.isAuthenticated() && authService.isAdmin()) {
    return router.createUrlTree(['/dashboard']);
  }

  return true;
};
