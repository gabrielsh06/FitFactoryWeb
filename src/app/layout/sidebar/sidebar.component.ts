import { Component, input, output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, RouterLinkActive } from '@angular/router';

export interface NavItem {
  label: string;
  route: string;
  icon: 'dashboard' | 'users' | 'attendance' | 'calendar';
}

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterLinkActive],
  template: `
    <aside class="sidebar" [class.collapsed]="collapsed()" [class.mobile-open]="mobileOpen()" aria-label="Navegación principal">
      <!-- Header de la marca -->
      <div class="sidebar-header">
        <div class="brand-logo">
          <div class="logo-circle">
            <span class="logo-letter">F</span>
          </div>
          <div class="brand-text" *ngIf="!collapsed()">
            <span class="brand-name">FITFACTORY</span>
            <span class="brand-sub">ADMIN PORTAL</span>
          </div>
        </div>

        <!-- Botón para colapsar en desktop -->
        <button 
          class="collapse-btn desktop-only" 
          (click)="toggleCollapse.emit()"
          [attr.aria-label]="collapsed() ? 'Expandir menú lateral' : 'Colapsar menú lateral'"
          type="button">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <polyline *ngIf="!collapsed()" points="15 18 9 12 15 6"></polyline>
            <polyline *ngIf="collapsed()" points="9 18 15 12 9 6"></polyline>
          </svg>
        </button>

        <!-- Botón cerrar en mobile -->
        <button 
          class="close-btn mobile-only" 
          (click)="closeMobile.emit()" 
          aria-label="Cerrar menú lateral"
          type="button">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <line x1="18" y1="6" x2="6" y2="18"></line>
            <line x1="6" y1="6" x2="18" y2="18"></line>
          </svg>
        </button>
      </div>

      <!-- Navegación -->
      <nav class="sidebar-nav">
        <ul class="nav-list">
          <li *ngFor="let item of navItems" class="nav-item">
            <a 
              [routerLink]="item.route" 
              routerLinkActive="active" 
              class="nav-link"
              [title]="collapsed() ? item.label : ''"
              (click)="closeMobile.emit()">
              <div class="nav-icon">
                <!-- SVG Iconos precisos -->
                <ng-container [ngSwitch]="item.icon">
                  <svg *ngSwitchCase="'dashboard'" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                    <rect x="3" y="3" width="7" height="9" rx="1"></rect>
                    <rect x="14" y="3" width="7" height="5" rx="1"></rect>
                    <rect x="14" y="12" width="7" height="9" rx="1"></rect>
                    <rect x="3" y="16" width="7" height="5" rx="1"></rect>
                  </svg>
                  <svg *ngSwitchCase="'users'" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                    <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path>
                    <circle cx="9" cy="7" r="4"></circle>
                    <path d="M23 21v-2a4 4 0 0 0-3-3.87"></path>
                    <path d="M16 3.13a4 4 0 0 1 0 7.75"></path>
                  </svg>
                  <svg *ngSwitchCase="'attendance'" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                    <line x1="18" y1="20" x2="18" y2="10"></line>
                    <line x1="12" y1="20" x2="12" y2="4"></line>
                    <line x1="6" y1="20" x2="6" y2="14"></line>
                  </svg>
                  <svg *ngSwitchCase="'calendar'" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                    <rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect>
                    <line x1="16" y1="2" x2="16" y2="6"></line>
                    <line x1="8" y1="2" x2="8" y2="6"></line>
                    <line x1="3" y1="10" x2="21" y2="10"></line>
                  </svg>
                </ng-container>
              </div>
              <span class="nav-label" *ngIf="!collapsed()">{{ item.label }}</span>
            </a>
          </li>
        </ul>
      </nav>

      <!-- Footer del Sidebar -->
      <div class="sidebar-footer" *ngIf="!collapsed()">
        <div class="version-tag">
          <span>v1.0.0-fase2</span>
          <span class="system-status">ONLINE</span>
        </div>
      </div>
    </aside>
  `,
  styles: [`
    :host {
      display: block;
      height: 100%;
    }

    .sidebar {
      width: var(--sidebar-width);
      height: 100%;
      background-color: var(--bg-surface);
      border-right: 1px solid var(--border-subtle);
      display: flex;
      flex-direction: column;
      transition: width 0.25s cubic-bezier(0.4, 0, 0.2, 1);
      position: relative;
      z-index: 40;
    }

    .sidebar.collapsed {
      width: var(--sidebar-collapsed-width);
    }

    /* Header */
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
      overflow: hidden;
    }

    .logo-circle {
      width: 40px;
      height: 40px;
      min-width: 40px;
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

    .collapse-btn, .close-btn {
      width: 32px;
      height: 32px;
      border-radius: var(--radius-sm);
      display: flex;
      align-items: center;
      justify-content: center;
      color: var(--text-secondary);
      transition: background 0.2s, color 0.2s;
    }

    .collapse-btn:hover, .close-btn:hover {
      background: rgba(255, 255, 255, 0.08);
      color: var(--text-primary);
    }

    /* Navegación */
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

    .nav-link.active .nav-icon {
      color: var(--color-primary-light);
    }

    .nav-icon {
      width: 24px;
      height: 24px;
      display: flex;
      align-items: center;
      justify-content: center;
      transition: color 0.2s ease;
    }

    /* Footer */
    .sidebar-footer {
      padding: 16px 18px;
      border-top: 1px solid var(--border-subtle);
    }

    .version-tag {
      display: flex;
      align-items: center;
      justify-content: space-between;
      font-size: 0.72rem;
      color: var(--text-tertiary);
      font-weight: 600;
    }

    .system-status {
      color: var(--color-success);
      font-weight: 800;
      letter-spacing: 0.05em;
    }

    .mobile-only {
      display: none;
    }

    /* Responsive Mobile */
    @media (max-width: 900px) {
      .desktop-only {
        display: none;
      }

      .mobile-only {
        display: flex;
      }

      .sidebar {
        position: fixed;
        top: 0;
        left: 0;
        bottom: 0;
        transform: translateX(-100%);
        width: 280px !important;
        box-shadow: var(--shadow-card);
      }

      .sidebar.mobile-open {
        transform: translateX(0);
      }
    }
  `]
})
export class SidebarComponent {
  readonly collapsed = input<boolean>(false);
  readonly mobileOpen = input<boolean>(false);
  readonly toggleCollapse = output<void>();
  readonly closeMobile = output<void>();

  readonly navItems: NavItem[] = [
    { label: 'Dashboard', route: '/dashboard', icon: 'dashboard' },
    { label: 'Socios', route: '/socios', icon: 'users' },
    { label: 'Asistencias', route: '/asistencias', icon: 'attendance' },
    { label: 'Clases y Reservas', route: '/clases', icon: 'calendar' }
  ];
}
