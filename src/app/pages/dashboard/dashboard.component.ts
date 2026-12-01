import { Component, signal, computed, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { forkJoin } from 'rxjs';
import { MetricCardComponent } from '../../shared/components/metric-card/metric-card.component';
import { BadgeComponent } from '../../shared/components/badge/badge.component';
import { DashboardService } from '../../core/services/dashboard.service';
import { UsuarioAdminDTO, AdminAccesosStatsDTO, ClaseDTO } from '../../core/models/dashboard.models';

@Component({
  selector: 'app-dashboard-page',
  standalone: true,
  imports: [CommonModule, MetricCardComponent, BadgeComponent],
  template: `
    <div class="dashboard-page">
      <!-- Banner de bienvenida administrativo -->
      <div class="welcome-banner">
        <div class="banner-content">
          <div class="banner-badge">
            <app-badge variant="admin" text="FASE 4: DASHBOARD EN VIVO" [showDot]="true"></app-badge>
          </div>
          <h2 class="banner-title">Panel de Control FitFactory</h2>
          <p class="banner-desc">
            Métricas reales del gimnasio sincronizadas directamente con FitFactoryBackend (Spring Boot 3).
          </p>
        </div>
        <div class="banner-actions">
          <button 
            class="btn-pill-refresh" 
            (click)="cargarDatos()" 
            [disabled]="loading() || loadingClases()"
            type="button"
            title="Recargar métricas en tiempo real">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" [class.spinning]="loading() || loadingClases()">
              <path d="M21.5 2v6h-6M21.34 15.57a10 10 0 1 1-.57-8.38l5.67-5.67"/>
            </svg>
            <span>{{ loading() || loadingClases() ? 'ACTUALIZANDO...' : 'ACTUALIZAR DATOS' }}</span>
          </button>
        </div>
      </div>

      <!-- Estado de Error con Reintento -->
      <div class="alert-box alert-error" *ngIf="error()" role="alert">
        <div class="error-content">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <circle cx="12" cy="12" r="10"></circle>
            <line x1="12" y1="8" x2="12" y2="12"></line>
            <line x1="12" y1="16" x2="12.01" y2="16"></line>
          </svg>
          <span>{{ error() }}</span>
        </div>
        <button class="btn-retry" (click)="cargarDatos()" type="button">Reintentar</button>
      </div>

      <!-- Tarjetas de Métricas Reales -->
      <section class="metrics-grid" aria-label="Métricas del sistema">
        <!-- A. Total Socios (Clientes con ROLE_CLIENTE) -->
        <app-metric-card
          title="Total de Socios"
          [value]="loading() ? '—' : totalSocios()"
          subtitle="Clientes registrados en el sistema"
          iconType="users"
          [footerText]="'Usuarios en sistema: ' + totalUsuariosGlobal()">
        </app-metric-card>

        <!-- B. Socios Activos (Cuentas habilitadas con estadoActivo = true) -->
        <app-metric-card
          title="Socios Activos"
          [value]="loading() ? '—' : sociosActivos()"
          subtitle="Cuentas habilitadas para acceso"
          iconType="users"
          [highlight]="true"
          [trend]="tasaActivos()"
          [trendPositive]="true"
          footerText="Porcentaje de socios activos">
        </app-metric-card>

        <!-- C. Accesos de Hoy (Conteo de validaciones QR de hoy) -->
        <app-metric-card
          title="Accesos Hoy"
          [value]="loading() ? '—' : accesosHoyPermitidos()"
          subtitle="Ingresos concedidos en torniquete"
          iconType="check"
          [footerText]="'Rechazados hoy: ' + accesosHoyRechazados()">
        </app-metric-card>

        <!-- D. Clases Futuras de la Semana -->
        <app-metric-card
          title="Próximas Clases"
          [value]="loading() ? '—' : proximasClasesCount()"
          subtitle="Clases futuras programadas esta semana"
          iconType="calendar"
          [footerText]="'Total semana: ' + clasesSemanaTotal()">
        </app-metric-card>
      </section>

      <!-- Tabla / Sección de Próximas Clases en Vivo -->
      <section class="classes-preview-section">
        <div class="section-header">
          <div class="header-titles">
            <h3 class="section-title">Próximas Clases Programadas</h3>
            <span class="section-sub">Horarios y disponibilidad de cupos en tiempo real</span>
          </div>
          <app-badge variant="admin" [text]="clasesFuturas().length + ' CLASES PENDIENTES'"></app-badge>
        </div>

        <!-- Estado de carga -->
        <div class="state-loading" *ngIf="loadingClases() && clases().length === 0">
          <span class="spinner-white"></span>
          <span>Consultando calendario de clases...</span>
        </div>

        <div class="state-empty" *ngIf="!loadingClases() && clasesError()" role="alert">
          <span class="empty-title">No se pudo cargar el calendario de clases</span>
          <span class="empty-sub">{{ clasesError() }}</span>
          <button class="btn-retry" (click)="cargarClases()" type="button">Reintentar</button>
        </div>

        <!-- Sin clases futuras -->
        <div class="state-empty" *ngIf="!loadingClases() && !clasesError() && clasesFuturas().length === 0">
          <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
            <rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect>
            <line x1="16" y1="2" x2="16" y2="6"></line>
            <line x1="8" y1="2" x2="8" y2="6"></line>
            <line x1="3" y1="10" x2="21" y2="10"></line>
          </svg>
          <span class="empty-title">No hay más clases programadas para hoy o el resto de la semana</span>
          <span class="empty-sub">Puedes programar nuevas clases desde la sección de Clases y Reservas.</span>
        </div>

        <!-- Listado de próximas clases -->
        <div class="classes-grid" *ngIf="clasesFuturas().length > 0">
          <div class="class-card" *ngFor="let clase of clasesFuturas().slice(0, 4)">
            <div class="class-time-badge">
              <span class="time-text">{{ formatearHora(clase.fechaHoraInicio) }}</span>
              <span class="date-text">{{ formatearFecha(clase.fechaHoraInicio) }}</span>
            </div>

            <div class="class-info">
              <div class="class-header">
                <span class="class-title">{{ clase.titulo }}</span>
                <span class="class-category">{{ clase.categoria }}</span>
              </div>
              <div class="class-meta">
                <span class="meta-item">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path><circle cx="12" cy="7" r="4"></circle></svg>
                  {{ clase.nombreEntrenador || 'Entrenador asignado' }}
                </span>
                <span class="meta-item">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="2"/></svg>
                  {{ clase.sala || 'Sala General' }}
                </span>
              </div>
            </div>

            <div class="class-occupancy">
              <span class="occupancy-numbers">{{ clase.cuposOcupados }} / {{ clase.cuposTotales }}</span>
              <div class="occupancy-bar">
                <div 
                  class="occupancy-fill" 
                  [style.width.%]="calcularPorcentajeOcupacion(clase.cuposOcupados, clase.cuposTotales)">
                </div>
              </div>
              <span class="cupos-disponibles">{{ clase.cuposDisponibles }} cupos libres</span>
            </div>
          </div>
        </div>
      </section>

      <!-- Panel de Distribución de Usuarios y Seguridad -->
      <section class="status-panel">
        <div class="panel-header">
          <h3 class="panel-title">Resumen de Cuentas y Accesos</h3>
          <app-badge variant="activo" text="DATOS SINCRONIZADOS" [showDot]="true"></app-badge>
        </div>
        <div class="modules-list">
          <div class="module-item">
            <div class="module-info">
              <span class="module-name">Distribución de Roles de Usuario</span>
              <span class="module-desc">
                {{ totalSocios() }} Clientes (ROLE_CLIENTE), {{ totalEntrenadores() }} Entrenadores, {{ totalAdmins() }} Administradores
              </span>
            </div>
            <app-badge variant="admin" [text]="totalUsuariosGlobal() + ' REGISTRADOS'"></app-badge>
          </div>

          <div class="module-item">
            <div class="module-info">
              <span class="module-name">Flujo de Accesos y Validaciones QR Hoy</span>
              <span class="module-desc">
                {{ accesosHoyPermitidos() }} accesos permitidos, {{ accesosHoyRechazados() }} accesos rechazados / no permitidos
              </span>
            </div>
            <app-badge [variant]="accesosHoyPermitidos() > 0 ? 'exito' : 'neutral'" [text]="accesosHoyTotal() + ' VALIDACIONES'"></app-badge>
          </div>
        </div>
      </section>
    </div>
  `,
  styles: [`
    .dashboard-page {
      display: flex;
      flex-direction: column;
      gap: 28px;
    }

    /* Welcome Banner */
    .welcome-banner {
      background: linear-gradient(135deg, rgba(26, 74, 255, 0.18) 0%, rgba(17, 24, 39, 0.9) 100%);
      border: 1px solid rgba(26, 74, 255, 0.35);
      border-radius: var(--radius-card-featured);
      padding: 28px 32px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 20px;
      flex-wrap: wrap;
      box-shadow: 0 4px 24px rgba(0, 0, 0, 0.4);
    }

    .banner-content {
      max-width: 650px;
      display: flex;
      flex-direction: column;
      gap: 10px;
    }

    .banner-title {
      font-size: 1.6rem;
      font-weight: 800;
      color: #ffffff;
      letter-spacing: -0.01em;
      margin: 0;
    }

    .banner-desc {
      color: var(--text-secondary);
      font-size: 0.92rem;
      line-height: 1.5;
      margin: 0;
    }

    .btn-pill-refresh {
      background-color: var(--color-btn-primary-bg);
      color: var(--color-btn-primary-text);
      font-weight: 800;
      font-size: 0.82rem;
      letter-spacing: 0.05em;
      text-transform: uppercase;
      padding: 12px 22px;
      border-radius: var(--radius-pill);
      display: inline-flex;
      align-items: center;
      gap: 8px;
      transition: all 0.2s ease;
      box-shadow: 0 4px 14px rgba(0, 0, 0, 0.35);
    }

    .btn-pill-refresh:hover:not(:disabled) {
      background-color: var(--color-btn-primary-hover);
      transform: translateY(-2px);
      box-shadow: 0 6px 18px rgba(0, 0, 0, 0.45);
    }

    .btn-pill-refresh:disabled {
      opacity: 0.7;
      cursor: not-allowed;
    }

    .spinning {
      animation: spin 1s linear infinite;
    }

    @keyframes spin {
      to { transform: rotate(360deg); }
    }

    /* Alerta de Error */
    .alert-box {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      padding: 14px 18px;
      border-radius: var(--radius-md);
      font-size: 0.88rem;
    }

    .alert-error {
      background-color: var(--color-error-bg);
      color: var(--color-error);
      border: 1px solid var(--color-error-border);
    }

    .error-content {
      display: flex;
      align-items: center;
      gap: 10px;
    }

    .btn-retry {
      background-color: var(--color-error);
      color: #ffffff;
      font-weight: 700;
      font-size: 0.78rem;
      padding: 6px 14px;
      border-radius: var(--radius-sm);
      transition: opacity 0.2s;
    }

    .btn-retry:hover {
      opacity: 0.85;
    }

    /* Grid de Métricas */
    .metrics-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
      gap: 20px;
    }

    /* Sección de Próximas Clases */
    .classes-preview-section {
      background-color: var(--bg-surface);
      border: 1px solid var(--border-subtle);
      border-radius: var(--radius-card-featured);
      padding: 26px;
      display: flex;
      flex-direction: column;
      gap: 20px;
    }

    .section-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      flex-wrap: wrap;
      gap: 12px;
      border-bottom: 1px solid var(--border-subtle);
      padding-bottom: 16px;
    }

    .header-titles {
      display: flex;
      flex-direction: column;
      gap: 3px;
    }

    .section-title {
      font-size: 1.2rem;
      font-weight: 800;
      color: #ffffff;
      margin: 0;
    }

    .section-sub {
      font-size: 0.82rem;
      color: var(--text-secondary);
    }

    .state-loading, .state-empty {
      padding: 40px 20px;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 12px;
      color: var(--text-secondary);
      text-align: center;
    }

    .spinner-white {
      width: 24px;
      height: 24px;
      border: 2px solid rgba(255, 255, 255, 0.2);
      border-top-color: #ffffff;
      border-radius: 50%;
      animation: spin 0.8s linear infinite;
    }

    .empty-title {
      font-weight: 700;
      color: #ffffff;
      font-size: 0.95rem;
    }

    .empty-sub {
      font-size: 0.82rem;
      color: var(--text-tertiary);
      max-width: 480px;
    }

    .classes-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
      gap: 16px;
    }

    .class-card {
      background-color: var(--bg-card);
      border: 1px solid var(--border-card);
      border-radius: var(--radius-card);
      padding: 18px;
      display: flex;
      flex-direction: column;
      gap: 14px;
      transition: all 0.2s ease;
    }

    .class-card:hover {
      background-color: var(--bg-card-hover);
      border-color: rgba(255, 255, 255, 0.12);
      transform: translateY(-2px);
    }

    .class-time-badge {
      display: flex;
      align-items: baseline;
      gap: 8px;
    }

    .time-text {
      font-size: 1.15rem;
      font-weight: 800;
      color: var(--color-primary-light);
    }

    .date-text {
      font-size: 0.78rem;
      font-weight: 600;
      color: var(--text-tertiary);
      text-transform: capitalize;
    }

    .class-info {
      display: flex;
      flex-direction: column;
      gap: 6px;
    }

    .class-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
    }

    .class-title {
      font-size: 1rem;
      font-weight: 700;
      color: #ffffff;
    }

    .class-category {
      font-size: 0.72rem;
      font-weight: 700;
      color: var(--text-secondary);
      background: rgba(255, 255, 255, 0.06);
      padding: 3px 8px;
      border-radius: var(--radius-sm);
      text-transform: uppercase;
    }

    .class-meta {
      display: flex;
      flex-direction: column;
      gap: 4px;
    }

    .meta-item {
      display: flex;
      align-items: center;
      gap: 6px;
      font-size: 0.8rem;
      color: var(--text-secondary);
    }

    .class-occupancy {
      display: flex;
      flex-direction: column;
      gap: 4px;
      padding-top: 10px;
      border-top: 1px solid var(--border-card);
    }

    .occupancy-numbers {
      font-size: 0.82rem;
      font-weight: 700;
      color: #ffffff;
    }

    .occupancy-bar {
      height: 6px;
      width: 100%;
      background-color: rgba(255, 255, 255, 0.08);
      border-radius: 3px;
      overflow: hidden;
    }

    .occupancy-fill {
      height: 100%;
      background: linear-gradient(90deg, var(--color-primary), var(--color-primary-light));
      border-radius: 3px;
      transition: width 0.3s ease;
    }

    .cupos-disponibles {
      font-size: 0.75rem;
      color: var(--color-success);
      font-weight: 600;
    }

    /* Panel de Estado y Resumen */
    .status-panel {
      background-color: var(--bg-surface);
      border: 1px solid var(--border-subtle);
      border-radius: var(--radius-card);
      padding: 24px;
      display: flex;
      flex-direction: column;
      gap: 18px;
    }

    .panel-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      border-bottom: 1px solid var(--border-subtle);
      padding-bottom: 14px;
    }

    .panel-title {
      font-size: 1.1rem;
      font-weight: 700;
      color: #ffffff;
      margin: 0;
    }

    .modules-list {
      display: flex;
      flex-direction: column;
      gap: 12px;
    }

    .module-item {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 14px 16px;
      background-color: rgba(255, 255, 255, 0.02);
      border: 1px solid var(--border-card);
      border-radius: var(--radius-md);
      transition: background 0.2s;
    }

    .module-item:hover {
      background-color: rgba(255, 255, 255, 0.04);
    }

    .module-info {
      display: flex;
      flex-direction: column;
      gap: 3px;
    }

    .module-name {
      font-size: 0.92rem;
      font-weight: 600;
      color: #ffffff;
    }

    .module-desc {
      font-size: 0.8rem;
      color: var(--text-tertiary);
    }
  `]
})
export class DashboardPageComponent implements OnInit {
  private dashboardService = inject(DashboardService);

  readonly loading = signal<boolean>(true);
  readonly loadingClases = signal<boolean>(true);
  readonly error = signal<string | null>(null);
  readonly clasesError = signal<string | null>(null);

  // Datos reales en Signals
  readonly usuarios = signal<UsuarioAdminDTO[]>([]);
  readonly accesosStats = signal<AdminAccesosStatsDTO | null>(null);
  readonly clases = signal<ClaseDTO[]>([]);

  // Cálculos derivados reactivos
  readonly totalUsuariosGlobal = computed(() => this.usuarios().length);

  /**
   * Socios: Aquellos que tienen ROLE_CLIENTE (excluye administradores y entrenadores puros)
   */
  readonly socios = computed(() => 
    this.usuarios().filter(u => u.roles.includes('ROLE_CLIENTE'))
  );

  readonly totalSocios = computed(() => this.socios().length);

  /**
   * Socios Activos: Socios con estadoActivo = true (cuenta habilitada por el gimnasio)
   */
  readonly sociosActivos = computed(() => 
    this.socios().filter(u => u.estadoActivo).length
  );

  readonly tasaActivos = computed(() => {
    const total = this.totalSocios();
    if (total === 0) return '0%';
    const pct = Math.round((this.sociosActivos() / total) * 100);
    return `${pct}% activos`;
  });

  readonly totalEntrenadores = computed(() => 
    this.usuarios().filter(u => u.roles.includes('ROLE_ENTRENADOR')).length
  );

  readonly totalAdmins = computed(() => 
    this.usuarios().filter(u => u.roles.includes('ROLE_ADMIN')).length
  );

  // Accesos Hoy
  readonly accesosHoyTotal = computed(() => this.accesosStats()?.totalAccesos ?? 0);
  readonly accesosHoyPermitidos = computed(() => this.accesosStats()?.accesosPermitidos ?? 0);
  readonly accesosHoyRechazados = computed(() => this.accesosStats()?.accesosRechazados ?? 0);

  // Clases
  readonly clasesSemanaTotal = computed(() => this.clases().length);

  /**
   * Clases futuras: Aquellas cuya fechaHoraInicio es posterior al momento actual
   */
  readonly clasesFuturas = computed(() => {
    const ahora = new Date();
    return this.clases()
      .filter(c => new Date(c.fechaHoraInicio) > ahora)
      .sort((a, b) => new Date(a.fechaHoraInicio).getTime() - new Date(b.fechaHoraInicio).getTime());
  });

  readonly proximasClasesCount = computed(() => this.clasesFuturas().length);

  ngOnInit(): void {
    this.cargarDatos();
  }

  cargarDatos(): void {
    this.loading.set(true);
    this.error.set(null);
    this.cargarClases();

    forkJoin({
      usuarios: this.dashboardService.obtenerUsuarios(),
      accesos: this.dashboardService.obtenerEstadisticasAccesos()
    }).subscribe({
      next: ({ usuarios, accesos }) => {
        this.usuarios.set(usuarios || []);
        this.accesosStats.set(accesos || null);
        this.loading.set(false);
      },
      error: (err) => {
        this.loading.set(false);
        if (err.status === 403) {
          this.error.set('No tienes permisos de Administrador para consultar las métricas del sistema.');
        } else if (err.status === 401) {
          this.error.set('Tu sesión ha expirado. Por favor ingresa nuevamente.');
        } else {
          this.error.set('Error al conectar con FitFactoryBackend. Verifica que el servidor esté activo en el puerto 8082.');
        }
      }
    });
  }

  cargarClases(): void {
    this.loadingClases.set(true);
    this.clasesError.set(null);

    this.dashboardService.obtenerClases().subscribe({
      next: (clases) => {
        this.clases.set(clases || []);
        this.loadingClases.set(false);
      },
      error: (err) => {
        this.loadingClases.set(false);
        if (err.status === 403) {
          this.clasesError.set('No tienes permisos para consultar las clases.');
        } else if (err.status === 401) {
          this.clasesError.set('Tu sesión ha expirado. Inicia sesión nuevamente.');
        } else {
          this.clasesError.set('Error al conectar con FitFactoryBackend.');
        }
      }
    });
  }

  calcularPorcentajeOcupacion(ocupados: number, totales: number): number {
    if (!totales || totales <= 0) return 0;
    return Math.min(100, Math.round((ocupados / totales) * 100));
  }

  formatearHora(fechaIso: string): string {
    try {
      const d = new Date(fechaIso);
      return d.toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' });
    } catch {
      return '';
    }
  }

  formatearFecha(fechaIso: string): string {
    try {
      const d = new Date(fechaIso);
      return d.toLocaleDateString('es-ES', { weekday: 'short', day: 'numeric', month: 'short' });
    } catch {
      return '';
    }
  }
}
