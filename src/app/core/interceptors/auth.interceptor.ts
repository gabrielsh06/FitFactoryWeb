import { HttpInterceptorFn, HttpErrorResponse } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';
import { AuthService } from '../services/auth.service';
import { environment } from '../../../environments/environment';

/**
 * Adjunta el JWT únicamente a peticiones de la API y gestiona sesiones expiradas.
 */
export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const authService = inject(AuthService);
  const router = inject(Router);

  const isApiRequest = req.url.startsWith(environment.apiUrl);
  const isAuthEndpoint = req.url.includes('/auth/login') || req.url.includes('/auth/register');

  let authReq = req;

  if (isApiRequest) {
    const headersConfig: Record<string, string> = {
      'ngrok-skip-browser-warning': 'true',
    };

    if (!isAuthEndpoint) {
      const token = authService.getToken();
      if (token) {
        headersConfig['Authorization'] = `Bearer ${token}`;
      }
    }

    authReq = req.clone({
      setHeaders: headersConfig,
    });
  }

  return next(authReq).pipe(
    catchError((error: HttpErrorResponse) => {
      if (error.status === 401 && !isAuthEndpoint) {
        authService.logout();
        if (!router.url.includes('/login')) {
          router.navigate(['/login'], { queryParams: { error: 'session_expired' } });
        }
      }

      return throwError(() => error);
    })
  );
};
