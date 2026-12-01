import { Component, signal, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { ReservasService } from '../../../core/services/reservas.service';
import { ReservaDTO } from '../../../core/models/reservas.models';

/**
 * Pantalla del cliente: clase confirmada más próxima (GET /api/reservas/proxima).
 * Muestra los datos prácticos de la reserva. Solo accesible para ROLE_CLIENTE.
 */
@Component({
  selector: 'app-cliente-proxima-page',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <div class="proxima-page">
      <header class="page-header">
        <div class="header-content">
          <h1 class="page-title">Próxima Reserva</h1>
          <p class="page-desc">
            La próxima clase que tienes reservada.
          </p>
        </div>
        <div class="header-actions">
          <button class="btn-refresh" (click)="cargarProxima()" [disabled]="loading()" type="button" title="Actualizar">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" [class.spinning]="loading()">
              <path d="M21.5 2v6h-6M21.34 15.57a10 10 0 1 1-.57-8.38l5.67-5.67"/>
            </svg>
          </button>
        </div>
      </header>

      <div class="alert alert-error" *ngIf="errorMessage()" role="alert">
        <span>{{ errorMessage() }}</span>
      </div>

      <!-- No tiene próxima reserva -->
      <div class="empty-state" *ngIf="!loading() && !proxima() && !errorMessage()">
        <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
          <circle cx="12" cy="12" r="10"></circle>
          <path d="M9 16l2 2 4-4"></path>
        </svg>
        <h3>No tienes una próxima reserva</h3>
        <p>Reserva una clase desde el catálogo para verla aquí.</p>
        <a routerLink="/cliente/clases" class="btn-primary-cat">Ir al catálogo de clases</a>
      </div>

      <!-- Tarjeta de la próxima reserva -->
      <section class="reserva-destacada" *ngIf="!loading() && proxima() as reserva">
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

        <div class="reserva-acciones">
          <a routerLink="/cliente/reservas" class="btn-ver-todas">Ver todas mis reservas</a>
        </div>
      </section>
    </div>
  `,
  styles: [`
    .proxima-page {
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

    .reserva-destacada {
      background: var(--bg-surface);
      border: 1px solid var(--border-subtle);
      border-radius: var(--radius-card);
      padding: 26px;
      display: flex;
      flex-direction: column;
      gap: 18px;
    }

    .reserva-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
    }

    .reserva-titulo {
      font-size: 1.35rem;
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
      padding-bottom: 14px;
    }

    .meta-item {
      display: flex;
      align-items: center;
      gap: 8px;
      font-size: 0.85rem;
      color: var(--text-secondary);
    }

    .reserva-acciones {
      margin-top: auto;
    }

    .btn-ver-todas {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      color: var(--color-primary-light);
      font-size: 0.85rem;
      font-weight: 700;
      text-decoration: underline;
    }

    .btn-ver-todas:hover { color: #ffffff; }

    @media (max-width: 500px) {
      .reserva-destacada { padding: 18px; }
    }
  `]
})
export class ClienteProximaPageComponent implements OnInit {
  private readonly reservasService = inject(ReservasService);

  readonly proxima = signal<ReservaDTO | null>(null);
  readonly loading = signal<boolean>(false);
  readonly errorMessage = signal<string | null>(null);

  ngOnInit(): void {
    this.cargarProxima();
  }

  cargarProxima(): void {
    this.loading.set(true);
    this.errorMessage.set(null);

    this.reservasService.getProximaReserva().subscribe({
      next: (reserva) => {
        this.proxima.set(reserva ?? null);
        this.loading.set(false);
      },
      error: (err) => {
        this.loading.set(false);
        if (err.status === 403) {
          this.errorMessage.set('No tienes permisos de cliente para consultar tu próxima reserva.');
        } else if (err.status === 401) {
          this.errorMessage.set('Tu sesión ha expirado. Inicia sesión nuevamente.');
        } else {
          this.errorMessage.set('Error al consultar tu próxima reserva en FitFactoryBackend.');
        }
      }
    });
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
