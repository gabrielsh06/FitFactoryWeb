import { TestBed } from '@angular/core/testing';
import { Router, ActivatedRouteSnapshot, RouterStateSnapshot, UrlTree } from '@angular/router';
import { adminGuard, authGuard, publicGuard } from './auth.guard';
import { AuthService } from '../services/auth.service';

describe('Auth Guards', () => {
  let authServiceMock: {
    isAuthenticated: ReturnType<typeof vi.fn>;
    isAdmin: ReturnType<typeof vi.fn>;
  };
  let routerMock: {
    createUrlTree: ReturnType<typeof vi.fn>;
  };

  const dummyRoute = {} as ActivatedRouteSnapshot;
  const dummyState = { url: '/dashboard' } as RouterStateSnapshot;

  beforeEach(() => {
    authServiceMock = {
      isAuthenticated: vi.fn(),
      isAdmin: vi.fn(),
    };

    routerMock = {
      createUrlTree: vi.fn((commands, extras) => ({ commands, extras } as unknown as UrlTree)),
    };

    TestBed.configureTestingModule({
      providers: [
        { provide: AuthService, useValue: authServiceMock },
        { provide: Router, useValue: routerMock },
      ],
    });
  });

  describe('authGuard', () => {
    it('debe permitir acceso si el usuario está autenticado', () => {
      authServiceMock.isAuthenticated.mockReturnValue(true);

      const result = TestBed.runInInjectionContext(() => authGuard(dummyRoute, dummyState));
      expect(result).toBe(true);
    });

    it('debe redirigir a /login con returnUrl si no está autenticado', () => {
      authServiceMock.isAuthenticated.mockReturnValue(false);

      TestBed.runInInjectionContext(() => authGuard(dummyRoute, dummyState));
      expect(routerMock.createUrlTree).toHaveBeenCalledWith(['/login'], {
        queryParams: { returnUrl: '/dashboard' },
      });
    });
  });

  describe('adminGuard', () => {
    it('debe permitir acceso si el usuario está autenticado y tiene ROLE_ADMIN', () => {
      authServiceMock.isAuthenticated.mockReturnValue(true);
      authServiceMock.isAdmin.mockReturnValue(true);

      const result = TestBed.runInInjectionContext(() => adminGuard(dummyRoute, dummyState));
      expect(result).toBe(true);
    });

    it('debe redirigir a login con error de rol no autorizado si no tiene ROLE_ADMIN', () => {
      authServiceMock.isAuthenticated.mockReturnValue(true);
      authServiceMock.isAdmin.mockReturnValue(false); // e.g. ROLE_CLIENTE

      TestBed.runInInjectionContext(() => adminGuard(dummyRoute, dummyState));
      expect(routerMock.createUrlTree).toHaveBeenCalledWith(['/login'], {
        queryParams: { error: 'unauthorized_role' },
      });
    });
  });

  describe('publicGuard', () => {
    it('debe redirigir a /dashboard si el usuario ya es ADMIN autenticado', () => {
      authServiceMock.isAuthenticated.mockReturnValue(true);
      authServiceMock.isAdmin.mockReturnValue(true);

      TestBed.runInInjectionContext(() => publicGuard(dummyRoute, dummyState));
      expect(routerMock.createUrlTree).toHaveBeenCalledWith(['/dashboard']);
    });

    it('debe permitir ver el login si no está autenticado', () => {
      authServiceMock.isAuthenticated.mockReturnValue(false);

      const result = TestBed.runInInjectionContext(() => publicGuard(dummyRoute, dummyState));
      expect(result).toBe(true);
    });
  });
});
