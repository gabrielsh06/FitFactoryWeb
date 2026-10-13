import { TestBed } from '@angular/core/testing';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { provideHttpClientTesting, HttpTestingController } from '@angular/common/http/testing';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { authInterceptor } from './auth.interceptor';
import { AuthService } from '../services/auth.service';
import { environment } from '../../../environments/environment';

describe('authInterceptor', () => {
  let http: HttpClient;
  let httpMock: HttpTestingController;
  let authService: AuthService;
  let router: Router;

  beforeEach(() => {
    sessionStorage.clear();

    const routerMock = {
      url: '/dashboard',
      navigate: vi.fn(),
    };

    TestBed.configureTestingModule({
      providers: [
        AuthService,
        { provide: Router, useValue: routerMock },
        provideHttpClient(withInterceptors([authInterceptor])),
        provideHttpClientTesting(),
      ],
    });

    http = TestBed.inject(HttpClient);
    httpMock = TestBed.inject(HttpTestingController);
    authService = TestBed.inject(AuthService);
    router = TestBed.inject(Router);
  });

  afterEach(() => {
    httpMock.verify();
    sessionStorage.clear();
  });

  it('debe adjuntar Authorization: Bearer <token> y ngrok-skip-browser-warning a peticiones dirigidas a la API', () => {
    sessionStorage.setItem('fitfactory_jwt_token', 'test-token-123');

    http.get(`${environment.apiUrl}/admin/usuarios`).subscribe();

    const req = httpMock.expectOne(`${environment.apiUrl}/admin/usuarios`);
    expect(req.request.headers.has('Authorization')).toBe(true);
    expect(req.request.headers.get('Authorization')).toBe('Bearer test-token-123');
    expect(req.request.headers.get('ngrok-skip-browser-warning')).toBe('true');
    req.flush([]);
  });

  it('NO debe adjuntar token a la petición de login /auth/login pero SÍ ngrok-skip-browser-warning', () => {
    sessionStorage.setItem('fitfactory_jwt_token', 'test-token-123');

    http.post(`${environment.apiUrl}/auth/login`, { email: 'a@a.com', password: '123' }).subscribe();

    const req = httpMock.expectOne(`${environment.apiUrl}/auth/login`);
    expect(req.request.headers.has('Authorization')).toBe(false);
    expect(req.request.headers.get('ngrok-skip-browser-warning')).toBe('true');
    req.flush({});
  });

  it('debe manejar 401 en endpoints protegidos cerrando sesión y redirigiendo al login', () => {
    sessionStorage.setItem('fitfactory_jwt_token', 'test-token-123');
    sessionStorage.setItem('fitfactory_user_session', JSON.stringify({ email: 'admin@fitfactory.com', roles: ['ROLE_ADMIN'] }));

    http.get(`${environment.apiUrl}/admin/usuarios`).subscribe({
      next: () => {
        throw new Error('debe fallar con 401');
      },
      error: (err) => {
        expect(err.status).toBe(401);
      },
    });

    const req = httpMock.expectOne(`${environment.apiUrl}/admin/usuarios`);
    req.flush({ message: 'Token expirado' }, { status: 401, statusText: 'Unauthorized' });

    expect(authService.isAuthenticated()).toBe(false);
    expect(router.navigate).toHaveBeenCalledWith(['/login'], { queryParams: { error: 'session_expired' } });
  });
});
