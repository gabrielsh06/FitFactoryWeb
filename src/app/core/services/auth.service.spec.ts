import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { AuthService } from './auth.service';
import { environment } from '../../../environments/environment';
import { AuthResponse } from '../models/auth.models';

describe('AuthService', () => {
  let service: AuthService;
  let httpMock: HttpTestingController;

  const mockAdminResponse: AuthResponse = {
    token: 'jwt-admin-token-xyz',
    tipo: 'Bearer',
    id: 1,
    nombre: 'Admin FitFactory',
    email: 'admin@fitfactory.com',
    roles: ['ROLE_ADMIN'],
  };

  const mockClienteResponse: AuthResponse = {
    token: 'jwt-cliente-token-abc',
    tipo: 'Bearer',
    id: 2,
    nombre: 'Cliente Juan',
    email: 'juan@cliente.com',
    roles: ['ROLE_CLIENTE'],
  };

  beforeEach(() => {
    sessionStorage.clear();

    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [AuthService],
    });

    service = TestBed.inject(AuthService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
    sessionStorage.clear();
  });

  it('debe iniciar sin usuario autenticado', () => {
    expect(service.currentUser()).toBeNull();
    expect(service.isAuthenticated()).toBe(false);
    expect(service.isAdmin()).toBe(false);
    expect(service.getToken()).toBeNull();
  });

  it('debe realizar login exitoso y actualizar signals para un ROLE_ADMIN', () => {
    service.login({ email: 'admin@fitfactory.com', password: 'password123' }).subscribe((res) => {
      expect(res.token).toBe('jwt-admin-token-xyz');
      expect(res.roles).toContain('ROLE_ADMIN');
    });

    const req = httpMock.expectOne(`${environment.apiUrl}/auth/login`);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual({ email: 'admin@fitfactory.com', password: 'password123' });

    req.flush(mockAdminResponse);

    expect(service.isAuthenticated()).toBe(true);
    expect(service.isAdmin()).toBe(true);
    expect(service.getToken()).toBe('jwt-admin-token-xyz');
    expect(service.currentUser()?.email).toBe('admin@fitfactory.com');
  });

  it('debe identificar que un usuario con ROLE_CLIENTE no es admin', () => {
    service.login({ email: 'juan@cliente.com', password: 'password123' }).subscribe();

    const req = httpMock.expectOne(`${environment.apiUrl}/auth/login`);
    req.flush(mockClienteResponse);

    expect(service.isAuthenticated()).toBe(true);
    expect(service.isAdmin()).toBe(false);
  });

  it('debe manejar error de credenciales incorrectas (401)', () => {
    let errorResponse: any;

    service.login({ email: 'wrong@fitfactory.com', password: 'badpassword' }).subscribe({
      next: () => {
        throw new Error('no debería tener éxito');
      },
      error: (err) => {
        errorResponse = err;
      },
    });

    const req = httpMock.expectOne(`${environment.apiUrl}/auth/login`);
    req.flush({ message: 'Bad credentials' }, { status: 401, statusText: 'Unauthorized' });

    expect(errorResponse.status).toBe(401);
    expect(service.isAuthenticated()).toBe(false);
    expect(service.getToken()).toBeNull();
  });

  it('debe cerrar sesión y limpiar el almacenamiento correctamente con logout()', () => {
    // Simular que ya había sesión
    service.login({ email: 'admin@fitfactory.com', password: 'password123' }).subscribe();
    httpMock.expectOne(`${environment.apiUrl}/auth/login`).flush(mockAdminResponse);

    expect(service.isAuthenticated()).toBe(true);

    service.logout();

    expect(service.isAuthenticated()).toBe(false);
    expect(service.currentUser()).toBeNull();
    expect(service.getToken()).toBeNull();
    expect(sessionStorage.getItem('fitfactory_jwt_token')).toBeNull();
  });
});
