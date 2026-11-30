import { Component, signal, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, RouterOutlet, Router, NavigationEnd } from '@angular/router';
import { filter } from 'rxjs';
import { TopbarComponent } from '../topbar/topbar.component';
import { BadgeComponent } from '../../shared/components/badge/badge.component';
import { AuthService } from '../../core/services/auth.service';

interface NavItem {
  label: string;
  route: string;
  icon: string;
}

@Component({
  selector: 'app-cliente-layout',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterOutlet, TopbarComponent, BadgeComponent],
  template: `
    <div class="layout-wrapper">
      <!-- Menú Lateral del Cliente -->
      <aside class="sidebar">
        <div class="sidebar-header">
          <div class="brand-logo">
            <div class="logo-circle"><span class="logo-letter">F</span></div>
            <div class="brand-text">
              <span class="brand-name">FITFACTORY</span>
              <span class="brand-sub">CLIENTE</span>
            </div>
          </div>
        </div>

        <nav class="sidebar-nav">
          <ul class="nav-list">
            <li *ngFor="let item of navItems" class="nav-item">
              <a 
                [routerLink]="item.route" 
                routerLinkActive="active" 
                class="nav-link"
                (click)="closeMobileMenu()">
                <div class="nav-icon">{{ item.icon }}</div>
                <span class="nav-label">{{ item.label }}</span>
              </a>
            </li>
          </ul>
        </nav>

        <div class="sidebar-footer">
          <app-badge variant="admin" text="ROL: CLIENTE" [showDot]="true"></app-badge>
        </div>
      </aside>

      <!-- Overlay sombreado para mobile -->
      <div 
        class="mobile-backdrop" 
        *ngIf="mobileMenuOpen()" 
        (click)="closeMobileMenu()" 
        aria-hidden="true">
      </div>

      <!-- Contenedor Principal (Topbar + Contenido Router) -->
      <div class="main-container">
        <app-topbar 
          [currentTitle]="sectionTitle()"
          [currentSubtitle]="sectionSubtitle()"
          badgeText="CLIENTE"
          badgeVariant="activo"
          (openMobileMenu)="openMobileMenu()">
        </app-topbar>

        <main class="content-area" tabindex="-1">
          <div class="content-inner">
            <router-outlet></router-outlet>
          </div>
        </main>
      </div>
    </div>
  `,
  styles: [`
    :host {
      display: block;
      height: 100vh;
      width: 100vw;
      overflow: hidden;
    }

    .layout-wrapper {
      display: flex;
      height: 100%;
      width: 100%;
      background-color: var(--bg-root);
      position: relative;
    }

    .mobile-backdrop {
      display: none;
    }

    .sidebar {
      width: var(--sidebar-width);
      height: 100%;
      background-color: var(--bg-surface);
      border-right: 1px solid var(--border-subtle);
      display: flex;
      flex-direction: column;
      position: relative;
      z-index: 40;
      flex-shrink: 0;
    }

    @media (max-width: 900px) {
      .sidebar {
        position: fixed;
        top: 0;
        left: 0;
        bottom: 0;
        transform: translateX(-100%);
        width: 280px !important;
        box-shadow: var(--shadow-card);
        z-index: 45;
      }
      .sidebar.mobile-open {
        transform: translateX(0);
      }
    }

    .sidebar-header {
      height: var(--topbar-height);
      padding: 0 18px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      border-bottom: 1px solid var(--border-subtle);
    }

    .brand-logo {
      display: flex;
      align-items: center;
      gap: 12px;
    }

    .logo-circle {
      width: 40px;
      height: 40px;
      border-radius: 12px;
      background: linear-gradient(135deg, var(--color-primary), #0d2a6e);
      border: 1px solid var(--color-primary-light);
      display: flex;
      align-items: center;
      justify-content: center;
      box-shadow: 0 2px 10px var(--color-primary-glow);
    }

    .logo-letter {
      color: #ffffff;
      font-weight: 900;
      font-size: 1.2rem;
      letter-spacing: -0.05em;
    }

    .brand-text {
      display: flex;
      flex-direction: column;
      white-space: nowrap;
    }

    .brand-name {
      font-size: 1rem;
      font-weight: 900;
      letter-spacing: 0.12em;
      color: #ffffff;
      line-height: 1.2;
    }

    .brand-sub {
      font-size: 0.65rem;
      font-weight: 700;
      letter-spacing: 0.15em;
      color: var(--color-primary-light);
    }

    .sidebar-nav {
      flex: 1;
      padding: 20px 12px;
      overflow-y: auto;
    }

    .nav-list {
      list-style: none;
      display: flex;
      flex-direction: column;
      gap: 6px;
    }

    .nav-link {
      display: flex;
      align-items: center;
      gap: 14px;
      padding: 12px 14px;
      border-radius: var(--radius-md);
      color: var(--text-secondary);
      font-size: 0.92rem;
      font-weight: 600;
      transition: all 0.2s ease;
      white-space: nowrap;
      border: 1px solid transparent;
    }

    .nav-link:hover {
      background-color: rgba(255, 255, 255, 0.05);
      color: var(--text-primary);
    }

    .nav-link.active {
      background-color: var(--color-badge-blue-bg);
      color: #ffffff;
      border-color: var(--color-badge-blue-border);
      box-shadow: 0 2px 12px rgba(26, 74, 255, 0.25);
    }

    .nav-icon {
      width: 24px;
      height: 24px;
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .sidebar-footer {
      padding: 16px 18px;
      border-top: 1px solid var(--border-subtle);
    }

    .main-container {
      flex: 1;
      display: flex;
      flex-direction: column;
      height: 100%;
      min-width: 0;
      overflow: hidden;
    }

    .content-area {
      flex: 1;
      overflow-y: auto;
      overflow-x: hidden;
      background: radial-gradient(circle at top right, rgba(26, 74, 255, 0.05), transparent 400px),
                  var(--bg-root);
      display: flex;
      flex-direction: column;
    }

    .content-inner {
      padding: 30px;
      max-width: 1400px;
      width: 100%;
      margin: 0 auto;
      flex: 1;
    }

    @media (max-width: 900px) {
      .mobile-backdrop {
        display: block;
        position: fixed;
        inset: 0;
        background-color: rgba(0, 0, 0, 0.65);
        backdrop-filter: blur(4px);
        z-index: 35;
      }
      .content-inner {
        padding: 20px 16px;
      }
    }
  `]
})
export class ClienteLayoutComponent {
  private router = inject(Router);
  readonly authService = inject(AuthService);

  readonly sidebarCollapsed = signal<boolean>(false);
  readonly mobileMenuOpen = signal<boolean>(false);
  readonly sectionTitle = signal<string>('Mis Reservas');
  readonly sectionSubtitle = signal<string>('Tus reservas de clases y predicciones de asistencia');

  readonly navItems: NavItem[] = [
    { label: 'Mis Reservas', route: '/cliente/reservas', icon: '📋' },
    { label: 'Catálogo de Clases', route: '/cliente/clases', icon: '🗓' },
    { label: 'Próxima Reserva', route: '/cliente/proxima', icon: '🎯' },
  ];

  constructor() {
    this.router.events
      .pipe(filter(event => event instanceof NavigationEnd))
      .subscribe(() => {
        this.updateTitles(this.router.url);
      });
    this.updateTitles(this.router.url);
  }

  openMobileMenu(): void {
    this.mobileMenuOpen.set(true);
  }

  closeMobileMenu(): void {
    this.mobileMenuOpen.set(false);
  }

  private updateTitles(url: string): void {
    if (url.includes('/clases')) {
      this.sectionTitle.set('Catálogo de Clases');
      this.sectionSubtitle.set('Elige una clase y reserva tu cupo');
    } else if (url.includes('/proxima')) {
      this.sectionTitle.set('Próxima Reserva');
      this.sectionSubtitle.set('Tu clase confirmada más próxima');
    } else {
      this.sectionTitle.set('Mis Reservas');
      this.sectionSubtitle.set('Tus reservas de clases y predicciones de asistencia');
    }
  }
}
