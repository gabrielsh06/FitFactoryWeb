import { Component, signal, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { BadgeComponent } from '../../../shared/components/badge/badge.component';
import { ReservasService } from '../../../core/services/reservas.service';
import { ReservaDTO, formatearProbNoshow, interpretarPrediccionAsistio, badgeVariantParaNivel } from '../../../core/models/reservas.models';

/**
 * Pantalla del cliente: listado de sus reservas (mis-reservas).
 * Cada reserva muestra los datos de predicción de no-show que devuelve el backend.
 * Solo accesible para ROLE_CLIENTE. Las llamadas van al backend Spring Boot.
 */
@Component({
  selector: 'app-cliente-reservas-page',
  standalone: true,
  imports: [CommonModule, BadgeComponent],
  template: `
    <div class="reservas-page">
      <header class="page-header">
        <div class="header-content">
          <h1 class="page-title">Mis Reservas</h1>
          <p class="page-desc">
            Tus reservas de clases grupales con la predicción de asistencia del modelo.
          </p>
        </div>
        <div class="header-actions">
          <button class="btn-refresh" (click)="cargarMisReservas()" [disabled]="loading()" type="button" title="Actualizar">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" [class.spinning]="loading()">
              <path d="M21.5 2v6h-6M21.34 15.57a10 10 0 1 1-.57-8.38l5.67-5.67"/>
            </svg>
            <span>ACTUALIZAR</span>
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

      <!-- Estado vacío -->
      <div class="empty-state" *ngIf="!loading() && reservas().length === 0 && !errorMessage()">
        <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
          <rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect>
          <line x1="16" y1="2" x2="16" y2="6"></line>
          <line x1="8" y1="2" x2="8" y2="6"></line>
          <line x1="3" y1="10" x2="21" y2="10"></line>
        </svg>
        <h3>No tienes reservas activas</h3>
        <p>Reserva una clase desde el catálogo y aquí verás tu predicción de asistencia.</p>
        <a routerLink="/cliente/clases" class="btn-primary-cat">Ir al catálogo de clases</a>
      </div>

      <!-- Listado de reservas -->
      <section class="reservas-grid" *ngIf="!loading() && reservas().length > 0" aria-label="Mis reservas">
        <div class="reserva-card" *ngFor="let reserva of reservas()">
          <div class="reserva-header">
            <div class="reserva-titulo">{{ reserva.tituloClase }}</div>
            <span class="cat-pill">{{ reserva.categoria }}</span>
          </div>

          <div class="reserva-meta">
            <div class="meta-item">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect>
                <line x1="16" y1="2" x2="16" y2="6"></line>
                <line x1="8" y1="2" x2="8" y2="6"></line>
                <line x1="3" y1="10" x2="21" y2="10"></line>
              </svg>
              <span>{{ formatearFecha(reserva.fechaHoraInicio) }} {{ formatearHora(reserva.fechaHoraInicio) }}</span>
            </div>
            <div class="meta-item">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path>
                <circle cx="12" cy="10" r="3"></circle>
              </svg>
              <span>{{ reserva.sala }}</span>
            </div>
            <div class="meta-item">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
                <circle cx="12" cy="7" r="4"></circle>
              </svg>
              <span>{{ reserva.estado }}</span>
            </div>
          </div>

          <!-- Predicción de no-show -->
          <div class="prediccion-card">
            <div class="prediccion-header">PREDICCIÓN DE ASISTENCIA</div>
            <div class="prediccion-resultado">
              <span class="resultado-texto">
                {{ interpretarPrediccionAsistio(reserva.prediccionAsistio) }}
              </span>
              <span class="resultado-valor">{{ formatearProbNoshow(reserva.probNoshow) }} de no-show</span>
            </div>
            <div class="prediccion-riesgo">
              <span class="riesgo-label">Nivel de riesgo:</span>
              <app-badge [variant]="badgeVariantParaNivel(reserva.nivelRiesgo)" [text]="reserva.nivelRiesgo"></app-badge>
            </div>
            <div class="prediccion-detalle">
              <span class="detalle-item">Modelo: {{ reserva.versionModelo || '—' }}</span>
              <span class="detalle-item" *ngIf="reserva.fechaPrediccion">Evaluado: {{ reserva.fechaPrediccion | date:'short' }}</span>
            </div>
            <div class="fallback-alerta" *ngIf="reserva.prediccionFallback">
              <span>⚠ Resultado temporal / de contingencia</span>
              <span class="fallback-desc">El servicio del modelo de predicción no respondió; este resultado no es una predicción real del modelo.</span>
            </div>
          </div>

          <div class="reserva-acciones">
            <button class="btn-cancel" (click)="cancelarReserva(reserva.id, reserva.tituloClase)" [disabled]="cancelandoId() === reserva.id" type="button">
              {{ cancelandoId() === reserva.id ? 'CANCELANDO...' : 'CANCELAR RESERVA' }}
            </button>
          </div>
        </div>
      </section>
    </div>
  `,
  styles: [`
    .reservas-page {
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
      margin-top: 4px;
      margin: 0;
    }

    .header-actions {
      display: flex;
      align-items: center;
      gap: 12px;
    }

    .btn-refresh {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      width: 46px;
      height: 46px;
      background-color: var(--bg-surface-elevated);
      color: var(--text-primary);
      border: 1px solid var(--border-subtle);
      border-radius: 50%;
      transition: all 0.2s ease;
    }

    .btn-refresh:hover:not(:disabled) {
      background-color: rgba(255, 255, 255, 0.1);
    }

    .btn-refresh span {
      display: none;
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

    .empty-state p {
      margin: 0;
      max-width: 420px;
    }

    .btn-primary-cat {
      margin-top: 14px;
      display: inline-flex;
      align-items: center;
      gap: 8px;
      background-color: var(--color-btn-primary-bg);
      color: var(--color-btn-primary-text);
      padding: 10px 22px;
      border-radius: var(--radius-pill);
      font-weight: 700;
      font-size: 0.85rem;
    }

    /* Grid de reservas */
    .reservas-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(340px, 1fr));
      gap: 20px;
    }

    .reserva-card {
      display: flex;
      flex-direction: column;
      gap: 14px;
      background: var(--bg-surface);
      border: 1px solid var(--border-subtle);
      border-radius: var(--radius-card);
      padding: 20px;
      transition: transform 0.2s ease, border-color 0.2s ease;
    }

    .reserva-card:hover {
      transform: translateY(-2px);
      border-color: rgba(255, 255, 255, 0.15);
    }

    .reserva-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
    }

    .reserva-titulo {
      font-size: 1.1rem;
      font-weight: 800;
      color: var(--text-primary);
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

    .reserva-meta {
      display: flex;
      gap: 14px;
      flex-wrap: wrap;
      border-bottom: 1px solid var(--border-subtle);
      padding-bottom: 10px;
    }

    .meta-item {
      display: flex;
      align-items: center;
      gap: 8px;
      font-size: 0.85rem;
      color: var(--text-secondary);
    }

    /* Predicción */
    .prediccion-card {
      background: var(--bg-surface-elevated);
      border: 1px solid var(--border-card);
      border-radius: var(--radius-md);
      padding: 16px;
      display: flex;
      flex-direction: column;
      gap: 10px;
    }

    .prediccion-header {
      font-size: 0.75rem;
      font-weight: 800;
      letter-spacing: 0.08em;
      text-transform: uppercase;
      color: var(--text-tertiary);
    }

    .prediccion-resultado {
      display: flex;
      align-items: baseline;
      justify-content: space-between;
      gap: 10px;
    }

    .resultado-texto {
      font-size: 1.05rem;
      font-weight: 700;
      color: var(--text-primary);
    }

    .resultado-valor {
      font-size: 1rem;
      font-weight: 800;
      color: var(--color-primary-light);
    }

    .prediccion-riesgo {
      display: flex;
      align-items: center;
      gap: 10px;
    }

    .riesgo-label {
      font-size: 0.8rem;
      color: var(--text-secondary);
      font-weight: 600;
    }

    .prediccion-detalle {
      display: flex;
      gap: 16px;
      font-size: 0.75rem;
      color: var(--text-tertiary);
    }

    .detalle-item {
      white-space: nowrap;
    }

    .fallback-alerta {
      margin-top: 2px;
      display: flex;
      flex-direction: column;
      gap: 4px;
      padding: 8px 10px;
      background-color: var(--color-error-bg);
      border: 1px solid var(--color-error-border);
      border-radius: var(--radius-sm);
    }

    .fallback-alerta span {
      font-size: 0.78rem;
      font-weight: 600;
      color: var(--color-error);
    }

    .fallback-desc {
      font-weight: 500;
      color: rgba(248, 113, 113, 0.85);
    }

    .reserva-acciones {
      margin-top: auto;
    }

    .btn-cancel {
      width: 100%;
      padding: 10px;
      background-color: transparent;
      color: var(--color-error);
      border: 1px solid var(--color-error-border);
      border-radius: var(--radius-pill);
      font-size: 0.85rem;
      font-weight: 700;
      transition: all 0.2s ease;
    }

    .btn-cancel:hover:not(:disabled) {
      background-color: var(--color-error-bg);
    }

    .btn-cancel:disabled {
      opacity: 0.5;
      cursor: not-allowed;
    }

    @media (max-width: 500px) {
      .reservas-grid { grid-template-columns: 1fr; }
    }
  `]
})
export class ClienteReservasPageComponent implements OnInit {
  private readonly reservasService = inject(ReservasService);

  readonly reservas = signal<ReservaDTO[]>([]);
  readonly loading = signal<boolean>(false);
  readonly cancelandoId = signal<number | null>(null);
  readonly errorMessage = signal<string | null>(null);
  readonly successMessage = signal<string | null>(null);

  readonly formatearProbNoshow = formatearProbNoshow;
  readonly interpretarPrediccionAsistio = interpretarPrediccionAsistio;
  readonly badgeVariantParaNivel = badgeVariantParaNivel;

  ngOnInit(): void {
    this.cargarMisReservas();
  }

  cargarMisReservas(): void {
    this.loading.set(true);
    this.errorMessage.set(null);

    this.reservasService.getMisReservas().subscribe({
      next: (data) => {
        this.reservas.set(data || []);
        this.loading.set(false);
      },
      error: (err) => {
        this.loading.set(false);
        if (err.status === 403) {
          this.errorMessage.set('No tienes permisos de cliente para consultar tus reservas.');
        } else if (err.status === 401) {
          this.errorMessage.set('Tu sesión ha expirado. Inicia sesión nuevamente.');
        } else {
          this.errorMessage.set('Error al cargar tus reservas desde FitFactoryBackend.');
        }
      }
    });
  }

  cancelarReserva(reservaId: number, tituloClase: string): void {
    if (!confirm(`¿Cancelar la reserva "${tituloClase}"? Se liberará el cupo de la clase.`)) {
      return;
    }

    this.cancelandoId.set(reservaId);
    this.errorMessage.set(null);

    this.reservasService.cancelarReserva(reservaId).subscribe({
      next: () => {
        this.reservas.update((lista) => lista.filter((r) => r.id !== reservaId));
        this.cancelandoId.set(null);
        this.mostrarExito(`Reserva de "${tituloClase}" cancelada y cupo liberado.`);
      },
      error: (err) => {
        this.cancelandoId.set(null);
        if (err.status === 403) {
          this.errorMessage.set('No tienes permisos para cancelar esta reserva.');
        } else if (err.status === 401) {
          this.errorMessage.set('Tu sesión ha expirado. Inicia sesión nuevamente.');
        } else {
          this.errorMessage.set('No se pudo cancelar la reserva.');
        }
      }
    });
  }

  private mostrarExito(msg: string): void {
    this.successMessage.set(msg);
    setTimeout(() => this.successMessage.set(null), 4000);
  }

  formatearFecha(fechaIso: string): string {
    try {
      return new Date(fechaIso).toLocaleDateString('es-ES', { weekday: 'short', day: 'numeric', month: 'short' });
    } catch {
      return '';
    }
  }

  formatearHora(fechaIso: string): string {
    try {
      return new Date(fechaIso).toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' });
    } catch {
      return '';
    }
  }
}
