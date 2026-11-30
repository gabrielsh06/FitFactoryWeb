import { Component, signal, computed, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ClasesService } from '../../../core/services/clases.service';
import { ReservasService } from '../../../core/services/reservas.service';
import { ClaseAdmin } from '../../../core/models/clases.models';

/**
 * Pantalla del cliente: catálogo de clases disponibles para reservar.
 * Al reservar (POST /api/reservas/{claseId}) el backend devuelve la predicción de no-show.
 * Solo accesible para ROLE_CLIENTE. Todas las llamadas van al backend Spring Boot.
 */
@Component({
  selector: 'app-cliente-clases-page',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="clases-catalogo-page">
      <header class="page-header">
        <div class="header-content">
          <h1 class="page-title">Catálogo de Clases</h1>
          <p class="page-desc">
            Elige una clase y reserva tu cupo. Al confirmar la reserva verás tu predicción de asistencia.
          </p>
        </div>
        <div class="header-actions">
          <button class="btn-refresh" (click)="cargarClases()" [disabled]="loading()" type="button" title="Actualizar catálogo">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" [class.spinning]="loading()">
              <path d="M21.5 2v6h-6M21.34 15.57a10 10 0 1 1-.57-8.38l5.67-5.67"/>
            </svg>
          </button>
        </div>
      </header>

      <div class="alert alert-success" *ngIf="successMessage()" role="alert">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
          <polyline points="20 6 9 17 4 12"></polyline>
        </svg>
        <span>{{ successMessage() }}</span>
      </div>

      <div class="alert alert-error" *ngIf="errorMessage()" role="alert">
        <span>{{ errorMessage() }}</span>
      </div>

      <div class="empty-state" *ngIf="!loading() && clases().length === 0 && !errorMessage()">
        <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
          <circle cx="12" cy="12" r="10"></circle>
          <path d="M12 6v6l4 2"></path>
        </svg>
        <h3>No hay clases disponibles</h3>
        <p>Vuelve más tarde o consulta con recepción.</p>
      </div>

      <section class="cards-grid" *ngIf="!loading() && clases().length > 0">
        <div class="clase-card" *ngFor="let clase of clases()">
          <header class="card-header">
            <div class="card-badge-row">
              <span class="cat-pill">{{ clase.categoria }}</span>
              <span *ngIf="clase.reservadaPorMi" class="reservada-pill">YA RESERVADA</span>
            </div>
            <h2 class="clase-title">{{ clase.titulo }}</h2>
          </header>

          <div class="card-body">
            <div class="time-location-row">
              <div class="info-bubble">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <circle cx="12" cy="12" r="10"></circle>
                  <polyline points="12 6 12 12 16 14"></polyline>
                </svg>
                <span>{{ clase.fechaHoraInicio | date:'HH:mm' }} - {{ clase.fechaHoraFin | date:'HH:mm' }}</span>
              </div>
              <div class="info-bubble">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path>
                  <circle cx="12" cy="10" r="3"></circle>
                </svg>
                <span>{{ clase.sala }}</span>
              </div>
            </div>

            <div class="cupos-meter-section">
              <div class="cupos-meta">
                <span>Aforo: <strong>{{ clase.cuposOcupados }} / {{ clase.cuposTotales }} cupos</strong></span>
                <span class="cupos-disp" [class.text-danger]="clase.cuposDisponibles === 0">
                  {{ clase.cuposDisponibles }} libres
                </span>
              </div>
              <div class="progress-track">
                <div class="progress-fill" [ngClass]="getBarColorClass(getPorcentajeOcupacion(clase))" [style.width.%]="getPorcentajeOcupacion(clase)"></div>
              </div>
            </div>
          </div>

          <footer class="card-footer">
            <button
              class="btn-reservar"
              [disabled]="!clase.cuposDisponibles || clase.reservadaPorMi || reservandoId() === clase.id"
              (click)="reservarClase(clase.id, clase.titulo)"
              type="button">
              {{ reservandoId() === clase.id ? 'RESERVANDO...' : clase.reservadaPorMi ? 'RESERVADA' : 'RESERVAR CUPO' }}
            </button>
          </footer>
        </div>
      </section>
    </div>
  `,
  styles: [`
    .clases-catalogo-page {
      display: flex;
      flex-direction: column;
      gap: 24px;
    }

    .page-header {
      display: flex;
      align-items: flex-start;
      justify-content: space-between;
      flex-wrap: wrap;
      gap: 16px;
      padding-bottom: 8px;
    }

    .page-title {
      font-size: 1.75rem;
      font-weight: 800;
      letter-spacing: -0.02em;
      color: var(--text-primary);
      line-height: 1.2;
      margin: 0;
    }

    .page-desc {
      font-size: 0.95rem;
      color: var(--text-secondary);
      margin: 4px 0 0;
    }

    .header-actions {
      display: flex;
      align-items: center;
      gap: 12px;
    }

    .btn-refresh {
      width: 46px;
      height: 46px;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      background-color: var(--bg-surface-elevated);
      color: var(--text-primary);
      border: 1px solid var(--border-subtle);
      border-radius: 50%;
      transition: all 0.2s ease;
    }

    .btn-refresh:hover:not(:disabled) {
      background-color: rgba(255, 255, 255, 0.1);
    }

    .spinning { animation: spin 1s linear infinite; }
    @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }

    .alert {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 14px 18px;
      border-radius: var(--radius-md);
      font-size: 0.9rem;
      font-weight: 500;
    }

    .alert-success {
      background-color: var(--color-success-bg);
      border: 1px solid var(--color-success-border);
      color: var(--color-success);
    }

    .alert-error {
      background-color: var(--color-error-bg);
      border: 1px solid var(--color-error-border);
      color: var(--color-error);
    }

    .empty-state {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 12px;
      text-align: center;
      padding: 60px 24px;
      color: var(--text-tertiary);
    }

    .empty-state h3 {
      font-size: 1.2rem;
      color: var(--text-primary);
      margin: 0;
    }

    .empty-state p { margin: 0; max-width: 420px; }

    .cards-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
      gap: 20px;
    }

    .clase-card {
      display: flex;
      flex-direction: column;
      background: var(--bg-surface);
      border: 1px solid var(--border-subtle);
      border-radius: var(--radius-card);
      padding: 22px;
      transition: transform 0.2s ease, border-color 0.2s ease;
    }

    .clase-card:hover {
      transform: translateY(-2px);
      border-color: rgba(255, 255, 255, 0.15);
    }

    .card-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      margin-bottom: 16px;
    }

    .clase-title {
      font-size: 1.25rem;
      font-weight: 800;
      color: var(--text-primary);
      line-height: 1.25;
      margin: 0;
    }

    .cat-pill {
      font-size: 0.72rem;
      font-weight: 700;
      text-transform: uppercase;
      color: var(--color-primary-light);
      background-color: rgba(26, 74, 255, 0.15);
      padding: 3px 10px;
      border-radius: var(--radius-pill);
    }

    .reservada-pill {
      font-size: 0.72rem;
      font-weight: 700;
      color: var(--color-success);
      background-color: var(--color-success-bg);
      border: 1px solid var(--color-success-border);
      padding: 3px 10px;
      border-radius: var(--radius-pill);
    }

    .card-body {
      display: flex;
      flex-direction: column;
      gap: 14px;
      margin-bottom: 10px;
    }

    .time-location-row {
      display: flex;
      gap: 10px;
      flex-wrap: wrap;
    }

    .info-bubble {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      padding: 6px 12px;
      border-radius: var(--radius-sm);
      background-color: rgba(255, 255, 255, 0.04);
      border: 1px solid var(--border-subtle);
      font-size: 0.8rem;
      font-weight: 600;
      color: var(--text-secondary);
    }

    .cupos-meter-section {
      display: flex;
      flex-direction: column;
      gap: 6px;
      padding-top: 6px;
      border-top: 1px solid var(--border-subtle);
    }

    .cupos-meta {
      display: flex;
      justify-content: space-between;
      font-size: 0.8rem;
      color: var(--text-secondary);
    }

    .cupos-disp.text-danger { color: var(--color-error); font-weight: 700; }

    .progress-track {
      width: 100%;
      height: 8px;
      background-color: rgba(255, 255, 255, 0.08);
      border-radius: var(--radius-pill);
      overflow: hidden;
    }

    .progress-fill {
      height: 100%;
      border-radius: var(--radius-pill);
      transition: width 0.3s ease;
    }

    .bar-low { background-color: var(--color-success); }
    .bar-medium { background-color: #fbbf24; }
    .bar-full { background-color: var(--color-error); }

    .card-footer {
      display: flex;
      gap: 10px;
      margin-top: auto;
      padding-top: 16px;
      border-top: 1px solid var(--border-subtle);
    }

    .btn-reservar {
      flex: 1;
      padding: 10px 16px;
      background-color: var(--color-btn-primary-bg);
      color: var(--color-btn-primary-text);
      border-radius: var(--radius-pill);
      font-size: 0.85rem;
      font-weight: 800;
      letter-spacing: 0.04em;
      transition: all 0.2s ease;
    }

    .btn-reservar:hover:not(:disabled) {
      background-color: var(--color-btn-primary-hover);
      transform: translateY(-1px);
    }

    .btn-reservar:disabled {
      opacity: 0.5;
      cursor: not-allowed;
    }

    @media (max-width: 500px) {
      .cards-grid { grid-template-columns: 1fr; }
    }
  `]
})
export class ClienteClasesPageComponent implements OnInit {
  private readonly clasesService = inject(ClasesService);
  private readonly reservasService = inject(ReservasService);

  readonly clases = signal<ClaseAdmin[]>([]);
  readonly loading = signal<boolean>(false);
  readonly reservandoId = signal<number | null>(null);
  readonly errorMessage = signal<string | null>(null);
  readonly successMessage = signal<string | null>(null);

  ngOnInit(): void {
    this.cargarClases();
  }

  cargarClases(): void {
    this.loading.set(true);
    this.errorMessage.set(null);

    this.clasesService.getClases(0, 50, 'fechaHoraInicio,asc').subscribe({
      next: (res) => {
        this.clases.set(res.content || []);
        this.loading.set(false);
      },
      error: (err) => {
        this.loading.set(false);
        if (err.status === 403) {
          this.errorMessage.set('No tienes permisos para consultar el catálogo de clases.');
        } else {
          this.errorMessage.set('Error al cargar el catálogo de clases desde FitFactoryBackend.');
        }
      }
    });
  }

  reservarClase(claseId: number, tituloClase: string): void {
    this.reservandoId.set(claseId);
    this.errorMessage.set(null);

    this.reservasService.reservarClase(claseId).subscribe({
      next: (reservaCreada) => {
        this.reservandoId.set(null);
        // Actualiza el catálogo (los cupos cambian) y avisa al usuario.
        this.cargarClases();
        this.mostrarExito(
          `Reserva confirmada para "${reservaCreada.tituloClase}". Consulta la predicción en Mis Reservas.`
        );
      },
      error: (err) => {
        this.reservandoId.set(null);
        if (err.status === 403) {
          this.errorMessage.set('No tienes permisos de cliente para reservar clases.');
        } else if (err.status === 401) {
          this.errorMessage.set('Tu sesión ha expirado. Inicia sesión nuevamente.');
        } else if (err.status === 400 || err.status === 409) {
          this.errorMessage.set('No se pudo reservar: verifica que aún haya cupos disponibles.');
        } else {
          this.errorMessage.set('Error al crear la reserva en FitFactoryBackend.');
        }
      }
    });
  }

  private mostrarExito(msg: string): void {
    this.successMessage.set(msg);
    setTimeout(() => this.successMessage.set(null), 5000);
  }

  getPorcentajeOcupacion(clase: ClaseAdmin): number {
    if (!clase.cuposTotales || clase.cuposTotales === 0) return 0;
    return Math.min(100, Math.round((clase.cuposOcupados / clase.cuposTotales) * 100));
  }

  getBarColorClass(porcentaje: number): string {
    if (porcentaje >= 90) return 'bar-full';
    if (porcentaje >= 60) return 'bar-medium';
    return 'bar-low';
  }
}
