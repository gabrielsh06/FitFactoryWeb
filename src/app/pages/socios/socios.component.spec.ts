import { TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { DashboardService } from '../../core/services/dashboard.service';
import { SociosService } from '../../core/services/socios.service';
import { SocioAdmin } from '../../core/models/socios.models';
import { SociosPageComponent } from './socios.component';

describe('SociosPageComponent', () => {
  it('calcula las métricas usando usuarios de todas las páginas', async () => {
    const primeraPagina: SocioAdmin[] = Array.from({ length: 10 }, (_, index) => ({
      id: index + 1,
      nombre: `Cliente ${index + 1}`,
      email: `cliente${index + 1}@fitfactory.com`,
      roles: ['ROLE_CLIENTE'],
      estadoActivo: true
    }));
    const todosLosSocios: SocioAdmin[] = [
      ...primeraPagina,
      {
        id: 11,
        nombre: 'Entrenador',
        email: 'entrenador@fitfactory.com',
        roles: ['ROLE_ENTRENADOR'],
        estadoActivo: true
      },
      {
        id: 12,
        nombre: 'Admin',
        email: 'admin@fitfactory.com',
        roles: ['ROLE_ADMIN'],
        estadoActivo: false
      }
    ];

    await TestBed.configureTestingModule({
      imports: [SociosPageComponent],
      providers: [
        {
          provide: SociosService,
          useValue: {
            getSocios: () => of({
              content: primeraPagina,
              totalElements: todosLosSocios.length,
              totalPages: 2,
              size: 10,
              number: 0,
              first: true,
              last: false,
              empty: false,
              numberOfElements: 10
            })
          }
        },
        {
          provide: DashboardService,
          useValue: { obtenerUsuarios: () => of(todosLosSocios) }
        }
      ]
    }).compileComponents();

    const fixture = TestBed.createComponent(SociosPageComponent);
    fixture.detectChanges();

    const component = fixture.componentInstance;
    expect(component.socios().length).toBe(10);
    expect(component.totalElements()).toBe(12);
    expect(component.totalActivos()).toBe(11);
    expect(component.totalEntrenadores()).toBe(1);
    expect(component.totalAdmins()).toBe(1);

    fixture.destroy();
    TestBed.resetTestingModule();
  });
});
