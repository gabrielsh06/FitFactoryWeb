import { Component, input, output, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { BadgeComponent, BadgeVariant } from '../../shared/components/badge/badge.component';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-topbar',
  standalone: true,
  imports: [CommonModule, BadgeComponent],
  template: `
    <header class="topbar">
      <!-- Botón hamburguesa para mobile -->
      <button 
        class="menu-btn mobile-only" 
        (click)="openMobileMenu.emit()" 
        aria-label="Abrir menú de navegación"
        type="button">
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <line x1="3" y1="12" x2="21" y2="12"></line>
          <line x1="3" y1="6" x2="21" y2="6"></line>
          <line x1="3" y1="18" x2="21" y2="18"></line>
        </svg>
      </button>

      <!-- Título de sección actual -->
      <div class="section-info">
        <h1 class="section-title">{{ currentTitle() }}</h1>
        <span class="section-subtitle" *ngIf="currentSubtitle()">{{ currentSubtitle() }}</span>
      </div>

      <!-- Zona derecha: Estado del sistema + perfil + botón logout -->
      <div class="topbar-actions">
        <!-- Badge de rol de entorno -->
        <app-badge [variant]="badgeVariant()" [text]="badgeText()" [showDot]="true"></app-badge>

        <!-- Indicador de estado de conexión / portal -->
        <div class="portal-badge" title="Portal Administrativo Conectado">
          <span class="pulse-dot"></span>
          <span class="portal-text">WEB PORTAL</span>
        </div>

        <!-- Perfil del usuario autenticado real -->
        <div class="user-profile-slot" [title]="currentUser()?.email || 'Administrador'">
          <div class="avatar-circle">
            <span>{{ userInitial() }}</span>
          </div>
          <div class="user-meta desktop-only">
            <span class="user-name">{{ currentUser()?.nombre || 'Administrador' }}</span>
            <span class="user-role">{{ currentUser()?.email || 'FitFactory Staff' }}</span>
          </div>
        </div>

        <!-- Botón cerrar sesión -->
        <button 
          class="logout-btn" 
          (click)="onLogout()" 
          title="Cerrar sesión"
          aria-label="Cerrar sesión"
          type="button">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path>
            <polyline points="16 17 21 12 16 7"></polyline>
            <line x1="21" y1="12" x2="9" y2="12"></line>
          </svg>
        </button>
      </div>
    </header>
  `,
  styles: [`
    :host {
      display: block;
      width: 100%;
    }

    .topbar {
      height: var(--topbar-height);
      background-color: var(--bg-surface);
      border-bottom: 1px solid var(--border-subtle);
      padding: 0 28px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 16px;
    }

    .menu-btn {
      width: 40px;
      height: 40px;
      border-radius: var(--radius-md);
      display: flex;
      align-items: center;
      justify-content: center;
      color: var(--text-primary);
      background: rgba(255, 255, 255, 0.05);
      border: 1px solid var(--border-subtle);
      transition: background 0.2s ease;
    }

    .menu-btn:hover {
      background: rgba(255, 255, 255, 0.1);
    }

    .section-info {
      display: flex;
      flex-direction: column;
      gap: 2px;
    }

    .section-title {
      font-size: 1.25rem;
      font-weight: 800;
      color: var(--text-primary);
      letter-spacing: -0.01em;
      line-height: 1.2;
    }

    .section-subtitle {
      font-size: 0.8rem;
      color: var(--text-secondary);
      font-weight: 500;
    }

    .topbar-actions {
      display: flex;
      align-items: center;
      gap: 14px;
    }

    .portal-badge {
      display: flex;
      align-items: center;
      gap: 8px;
      background: rgba(255, 255, 255, 0.04);
      border: 1px solid var(--border-subtle);
      padding: 6px 12px;
      border-radius: var(--radius-sm);
    }

    .pulse-dot {
      width: 8px;
      height: 8px;
      border-radius: 50%;
      background-color: var(--color-success);
      box-shadow: 0 0 8px var(--color-success);
    }

    .portal-text {
      font-size: 0.75rem;
      font-weight: 700;
      letter-spacing: 0.05em;
      color: var(--text-secondary);
    }

    .user-profile-slot {
      display: flex;
      align-items: center;
      gap: 10px;
      padding: 4px 10px;
      border-radius: var(--radius-md);
      background: rgba(255, 255, 255, 0.03);
      border: 1px solid var(--border-subtle);
    }

    .avatar-circle {
      width: 34px;
      height: 34px;
      border-radius: 50%;
      background: linear-gradient(135deg, var(--color-primary), #0d2a6e);
      border: 1px solid var(--color-primary-light);
      display: flex;
      align-items: center;
      justify-content: center;
      color: #ffffff;
      font-size: 0.85rem;
      font-weight: 800;
    }

    .user-meta {
      display: flex;
      flex-direction: column;
    }

    .user-name {
      font-size: 0.82rem;
      font-weight: 700;
      color: var(--text-primary);
      line-height: 1.2;
    }

    .user-role {
      font-size: 0.7rem;
      color: var(--text-tertiary);
    }

    .logout-btn {
      width: 36px;
      height: 36px;
      border-radius: var(--radius-sm);
      display: flex;
      align-items: center;
      justify-content: center;
      color: var(--text-secondary);
      background: rgba(255, 255, 255, 0.04);
      border: 1px solid var(--border-subtle);
      transition: all 0.2s ease;
    }

    .logout-btn:hover {
      background: var(--color-error-bg);
      color: var(--color-error);
      border-color: var(--color-error-border);
    }

    .mobile-only {
      display: none;
    }

    @media (max-width: 900px) {
      .topbar {
        padding: 0 16px;
      }

      .mobile-only {
        display: flex;
      }

      .portal-badge {
        display: none;
      }
    }
  `]
})
export class TopbarComponent {
  private authService = inject(AuthService);
  private router = inject(Router);

  readonly currentTitle = input<string>('Panel Administrativo');
  readonly currentSubtitle = input<string>('FitFactory Management System');
  readonly badgeText = input<string>('ADMIN');
  readonly badgeVariant = input<BadgeVariant>('admin');
  readonly openMobileMenu = output<void>();

  readonly currentUser = this.authService.currentUser;

  userInitial(): string {
    const user = this.currentUser();
    return user && user.nombre ? user.nombre.charAt(0).toUpperCase() : 'A';
  }

  onLogout(): void {
    this.authService.logout();
    this.router.navigate(['/login']);
  }
}
