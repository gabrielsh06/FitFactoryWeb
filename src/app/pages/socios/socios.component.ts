import { Component, signal, computed, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { BadgeComponent } from '../../shared/components/badge/badge.component';
import { DashboardService } from '../../core/services/dashboard.service';
import { SociosService } from '../../core/services/socios.service';
import { SocioAdmin } from '../../core/models/socios.models';

@Component({
  selector: 'app-socios-page',
  standalone: true,
  imports: [CommonModule, FormsModule, BadgeComponent],
  templateUrl: './socios.component.html',
  styleUrls: ['./socios.component.css']
})
export class SociosPageComponent implements OnInit {
  private readonly sociosService = inject(SociosService);
  private readonly dashboardService = inject(DashboardService);

  // Estados Reactivos Principales (Signals)
  readonly socios = signal<SocioAdmin[]>([]);
  readonly sociosGlobales = signal<SocioAdmin[]>([]);
  readonly loading = signal<boolean>(false);
  readonly loadingMetricas = signal<boolean>(false);
  readonly updating = signal<boolean>(false);
  readonly errorMessage = signal<string | null>(null);
  readonly errorMetricas = signal<string | null>(null);
  readonly successMessage = signal<string | null>(null);

  // Paginación (Signals)
  readonly currentPage = signal<number>(0);
  readonly pageSize = signal<number>(10);
  readonly totalElements = signal<number>(0);
  readonly totalPages = signal<number>(0);

  // Filtros (Signals)
  readonly searchQuery = signal<string>('');
  readonly roleFilter = signal<string>('TODOS');
  readonly statusFilter = signal<string>('TODOS');

  // Modal / Drawer de Detalle y Edición (Signals)
  readonly selectedSocio = signal<SocioAdmin | null>(null);
  readonly modalOpen = signal<boolean>(false);
  readonly editRole = signal<'ROLE_CLIENTE' | 'ROLE_ENTRENADOR' | 'ROLE_ADMIN'>('ROLE_CLIENTE');

  // Socios filtrados computados en el cliente para búsqueda instantánea
  readonly filteredSocios = computed(() => {
    let list = this.socios();
    const query = this.searchQuery().trim().toLowerCase();
    const role = this.roleFilter();
    const status = this.statusFilter();

    if (query) {
      list = list.filter(s =>
        s.nombre.toLowerCase().includes(query) ||
        s.email.toLowerCase().includes(query) ||
        (s.telefono && s.telefono.toLowerCase().includes(query))
      );
    }

    if (role !== 'TODOS') {
      list = list.filter(s => s.roles && s.roles.includes(role));
    }

    if (status !== 'TODOS') {
      const wantActive = status === 'ACTIVO';
      list = list.filter(s => s.estadoActivo === wantActive);
    }

    return list;
  });

  // Métricas rápidas de los socios
  readonly totalActivos = computed(() => this.sociosGlobales().filter(s => s.estadoActivo).length);
  readonly totalEntrenadores = computed(() => this.sociosGlobales().filter(s => s.roles.includes('ROLE_ENTRENADOR')).length);
  readonly totalAdmins = computed(() => this.sociosGlobales().filter(s => s.roles.includes('ROLE_ADMIN')).length);

  ngOnInit(): void {
    this.actualizarDatos();
  }

  actualizarDatos(): void {
    this.cargarSocios();
    this.cargarMetricasGlobales();
  }

  cargarMetricasGlobales(): void {
    this.loadingMetricas.set(true);
    this.errorMetricas.set(null);

    this.dashboardService.obtenerUsuarios().subscribe({
      next: (usuarios) => {
        this.sociosGlobales.set(usuarios);
        this.loadingMetricas.set(false);
      },
      error: () => {
        this.loadingMetricas.set(false);
        this.errorMetricas.set('No se pudieron cargar las métricas globales de socios.');
      }
    });
  }

  cargarSocios(): void {
    this.loading.set(true);
    this.errorMessage.set(null);

    this.sociosService.getSocios(this.currentPage(), this.pageSize(), 'id,desc').subscribe({
      next: (res) => {
        this.socios.set(res.content || []);
        this.totalElements.set(res.totalElements || 0);
        this.totalPages.set(res.totalPages || 0);
        this.loading.set(false);
      },
      error: (err) => {
        this.loading.set(false);
        this.errorMessage.set(
          err.status === 403
            ? 'Acceso denegado: Se requiere rol de Administrador para gestionar socios.'
            : 'Error al conectar con el servidor. Revisa tu conexión o el backend.'
        );
      }
    });
  }

  // Paginación
  cambiarPagina(nuevaPagina: number): void {
    if (nuevaPagina >= 0 && nuevaPagina < this.totalPages() && nuevaPagina !== this.currentPage()) {
      this.currentPage.set(nuevaPagina);
      this.cargarSocios();
    }
  }

  cambiarPageSize(nuevoSize: number): void {
    this.pageSize.set(nuevoSize);
    this.currentPage.set(0);
    this.cargarSocios();
  }

  // Acciones sobre socios
  toggleEstado(socio: SocioAdmin, event?: Event): void {
    if (event) event.stopPropagation();
    this.updating.set(true);

    this.sociosService.toggleEstado(socio.id).subscribe({
      next: (res) => {
        // Actualización optimista local
        this.socios.update(list =>
          list.map(s => s.id === socio.id ? { ...s, estadoActivo: !s.estadoActivo } : s)
        );
        this.sociosGlobales.update(list =>
          list.map(s => s.id === socio.id ? { ...s, estadoActivo: !s.estadoActivo } : s)
        );

        if (this.selectedSocio()?.id === socio.id) {
          this.selectedSocio.update(s => s ? { ...s, estadoActivo: !s.estadoActivo } : null);
        }

        this.mostrarExito(res.mensaje || 'Estado del socio actualizado correctamente.');
        this.updating.set(false);
      },
      error: (err) => {
        this.updating.set(false);
        this.errorMessage.set(err.error?.message || 'No se pudo alternar el estado del socio.');
      }
    });
  }

  guardarRol(): void {
    const socio = this.selectedSocio();
    if (!socio) return;

    const nuevoRol = this.editRole();
    this.updating.set(true);

    this.sociosService.actualizarRol(socio.id, nuevoRol).subscribe({
      next: (res) => {
        this.socios.update(list =>
          list.map(s => s.id === socio.id ? { ...s, roles: [nuevoRol] } : s)
        );
        this.sociosGlobales.update(list =>
          list.map(s => s.id === socio.id ? { ...s, roles: [nuevoRol] } : s)
        );

        this.selectedSocio.update(s => s ? { ...s, roles: [nuevoRol] } : null);
        this.mostrarExito(res.mensaje || `Rol actualizado exitosamente a ${nuevoRol}.`);
        this.updating.set(false);
        this.cerrarModal();
      },
      error: (err) => {
        this.updating.set(false);
        this.errorMessage.set(err.error?.message || 'Error al actualizar el rol.');
      }
    });
  }

  // Modal / Drawer
  abrirDetalle(socio: SocioAdmin): void {
    this.selectedSocio.set(socio);
    const primerRol = socio.roles && socio.roles.length > 0 ? socio.roles[0] : 'ROLE_CLIENTE';
    this.editRole.set(primerRol as any);
    this.modalOpen.set(true);
  }

  cerrarModal(): void {
    this.modalOpen.set(false);
    this.selectedSocio.set(null);
  }

  // Helpers de visualización
  getRolPrincipal(roles: string[]): string {
    if (!roles || roles.length === 0) return 'CLIENTE';
    if (roles.includes('ROLE_ADMIN')) return 'ADMIN';
    if (roles.includes('ROLE_ENTRENADOR')) return 'ENTRENADOR';
    return 'CLIENTE';
  }

  getRolBadgeVariant(roles: string[]): 'admin' | 'activo' | 'neutral' {
    if (roles.includes('ROLE_ADMIN')) return 'admin';
    if (roles.includes('ROLE_ENTRENADOR')) return 'activo';
    return 'neutral';
  }

  private mostrarExito(msg: string): void {
    this.successMessage.set(msg);
    setTimeout(() => {
      this.successMessage.set(null);
    }, 4000);
  }
}
