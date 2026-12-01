import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting, HttpTestingController } from '@angular/common/http/testing';
import { DashboardService } from './dashboard.service';
import { environment } from '../../../environments/environment';
import { UsuarioAdminDTO, AdminAccesosStatsDTO, ClaseDTO } from '../models/dashboard.models';

describe('DashboardService', () => {
  let service: DashboardService;
  let httpMock: HttpTestingController;

  const mockUsuarios: UsuarioAdminDTO[] = [
    { id: 1, nombre: 'Admin Uno', email: 'admin@gym.com', roles: ['ROLE_ADMIN'], estadoActivo: true },
    { id: 2, nombre: 'Cliente Dos', email: 'cliente@gym.com', roles: ['ROLE_CLIENTE'], estadoActivo: true },
    { id: 3, nombre: 'Cliente Tres', email: 'inactivo@gym.com', roles: ['ROLE_CLIENTE'], estadoActivo: false },
    { id: 4, nombre: 'Coach Cuatro', email: 'coach@gym.com', roles: ['ROLE_ENTRENADOR'], estadoActivo: true },
  ];

  const mockAccesos: AdminAccesosStatsDTO = {
    fecha: '2026-10-10',
    totalAccesos: 15,
    accesosPermitidos: 13,
    accesosRechazados: 2,
  };

  const mockClases: ClaseDTO[] = [
    {
      id: 1,
      titulo: 'CrossFit WOD',
      categoria: 'Fuerza',
      fechaHoraInicio: new Date(Date.now() + 3600000).toISOString(), // 1 hora en el futuro
      fechaHoraFin: new Date(Date.now() + 7200000).toISOString(),
      sala: 'Box 1',
      cuposTotales: 20,
      cuposOcupados: 12,
      cuposDisponibles: 8,
      nombreEntrenador: 'Coach Mike',
    },
    {
      id: 2,
      titulo: 'Spinning Pasado',
      categoria: 'Cardio',
      fechaHoraInicio: new Date(Date.now() - 3600000).toISOString(), // 1 hora en el pasado
      fechaHoraFin: new Date(Date.now()).toISOString(),
      sala: 'Sala Ciclo',
      cuposTotales: 25,
      cuposOcupados: 25,
      cuposDisponibles: 0,
      nombreEntrenador: 'Coach Ana',
    },
  ];

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        DashboardService,
        provideHttpClient(),
        provideHttpClientTesting(),
      ],
    });

    service = TestBed.inject(DashboardService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('debe obtener todos los usuarios de las páginas y permitir clasificar roles', () => {
    service.obtenerUsuarios().subscribe((usuarios) => {
      expect(usuarios.length).toBe(4);
      const socios = usuarios.filter((u) => u.roles.includes('ROLE_CLIENTE'));
      const sociosActivos = socios.filter((s) => s.estadoActivo);
      expect(socios.length).toBe(2);
      expect(sociosActivos.length).toBe(1);
    });

    const reqPrimeraPagina = httpMock.expectOne((req) =>
      req.url === `${environment.apiUrl}/admin/usuarios` && req.params.get('page') === '0'
    );
    expect(reqPrimeraPagina.request.method).toBe('GET');
    reqPrimeraPagina.flush({
      content: mockUsuarios.slice(0, 2),
      number: 0,
      totalPages: 2,
    });

    const reqSegundaPagina = httpMock.expectOne((req) =>
      req.url === `${environment.apiUrl}/admin/usuarios` && req.params.get('page') === '1'
    );
    reqSegundaPagina.flush({
      content: mockUsuarios.slice(2),
      number: 1,
      totalPages: 2,
    });
  });

  it('conserva compatibilidad cuando el endpoint devuelve un arreglo directo', () => {
    service.obtenerUsuarios().subscribe((usuarios) => {
      expect(usuarios).toEqual(mockUsuarios);
    });

    const req = httpMock.expectOne((request) =>
      request.url === `${environment.apiUrl}/admin/usuarios` && request.params.get('page') === '0'
    );
    req.flush(mockUsuarios);
  });

  it('debe obtener estadísticas de accesos agregadas para hoy', () => {
    service.obtenerEstadisticasAccesos().subscribe((stats) => {
      expect(stats.totalAccesos).toBe(15);
      expect(stats.accesosPermitidos).toBe(13);
      expect(stats.accesosRechazados).toBe(2);
    });

    const req = httpMock.expectOne(`${environment.apiUrl}/admin/usuarios/accesos/stats`);
    expect(req.request.method).toBe('GET');
    req.flush(mockAccesos);
  });

  it('debe obtener clases y permitir filtrar clases futuras con cupos disponibles', () => {
    service.obtenerClases().subscribe((clases) => {
      expect(clases.length).toBe(2);
      const ahora = new Date();
      const futuras = clases.filter((c) => new Date(c.fechaHoraInicio) > ahora);
      expect(futuras.length).toBe(1);
      expect(futuras[0].titulo).toBe('CrossFit WOD');
      expect(futuras[0].cuposDisponibles).toBe(8);
    });

    const req = httpMock.expectOne((request) =>
      request.url === `${environment.apiUrl}/clases` && request.params.get('page') === '0'
    );
    expect(req.request.method).toBe('GET');
    req.flush({
      content: mockClases,
      totalElements: mockClases.length,
      totalPages: 1,
      size: 10,
      number: 0,
    });
  });
});
