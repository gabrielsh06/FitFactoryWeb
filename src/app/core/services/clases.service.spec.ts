import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { of } from 'rxjs';
import { DashboardService } from './dashboard.service';
import { ClasesService } from './clases.service';

describe('ClasesService', () => {
  it('incluye entrenadores aunque estén en páginas posteriores de usuarios', () => {
    const usuarios = [
      ...Array.from({ length: 10 }, (_, index) => ({
        id: index + 1,
        nombre: `Cliente ${index + 1}`,
        email: `cliente${index + 1}@fitfactory.com`,
        roles: ['ROLE_CLIENTE'],
        estadoActivo: true
      })),
      {
        id: 11,
        nombre: 'Entrenador',
        email: 'entrenador@fitfactory.com',
        roles: ['ROLE_ENTRENADOR'],
        estadoActivo: true
      }
    ];

    TestBed.configureTestingModule({
      providers: [
        ClasesService,
        provideHttpClient(),
        {
          provide: DashboardService,
          useValue: { obtenerUsuarios: () => of(usuarios) }
        }
      ]
    });

    const service = TestBed.inject(ClasesService);
    service.getEntrenadores().subscribe(entrenadores => {
      expect(entrenadores).toEqual([
        { id: 11, nombre: 'Entrenador', email: 'entrenador@fitfactory.com' }
      ]);
    });

    TestBed.resetTestingModule();
  });
});
