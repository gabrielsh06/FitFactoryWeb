import { Component, signal, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterOutlet, Router, NavigationEnd } from '@angular/router';
import { filter } from 'rxjs';
import { SidebarComponent } from '../sidebar/sidebar.component';
import { TopbarComponent } from '../topbar/topbar.component';

@Component({
  selector: 'app-admin-layout',
  standalone: true,
  imports: [CommonModule, RouterOutlet, SidebarComponent, TopbarComponent],
  template: `
    <div class="layout-wrapper">
      <!-- Menú Lateral -->
      <app-sidebar 
        [collapsed]="sidebarCollapsed()"
        [mobileOpen]="mobileMenuOpen()"
        (toggleCollapse)="toggleSidebar()"
        (closeMobile)="closeMobileMenu()">
      </app-sidebar>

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

    .main-container {
      flex: 1;
      display: flex;
      flex-direction: column;
      height: 100%;
      min-width: 0; /* Previene desbordamiento en Flexbox */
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
export class AdminLayoutComponent {
  private router = inject(Router);

  readonly sidebarCollapsed = signal<boolean>(false);
  readonly mobileMenuOpen = signal<boolean>(false);
  readonly sectionTitle = signal<string>('Dashboard');
  readonly sectionSubtitle = signal<string>('Panel de control y métricas generales');

  constructor() {
    // Actualizar dinámicamente el título según la URL activa
    this.router.events
      .pipe(filter(event => event instanceof NavigationEnd))
      .subscribe(() => {
        this.updateTitles(this.router.url);
      });

    // Iniciar con el título actual
    this.updateTitles(this.router.url);
  }

  toggleSidebar(): void {
    this.sidebarCollapsed.update(val => !val);
  }

  openMobileMenu(): void {
    this.mobileMenuOpen.set(true);
  }

  closeMobileMenu(): void {
    this.mobileMenuOpen.set(false);
  }

  private updateTitles(url: string): void {
    if (url.includes('/socios')) {
      this.sectionTitle.set('Gestión de Socios');
      this.sectionSubtitle.set('Control de usuarios, membresías y asignación de roles');
    } else if (url.includes('/asistencias')) {
      this.sectionTitle.set('Control de Asistencias');
      this.sectionSubtitle.set('Monitor de ingresos, escaneos QR y métricas de flujo');
    } else if (url.includes('/clases')) {
      this.sectionTitle.set('Clases y Reservas');
      this.sectionSubtitle.set('Programación de clases grupales y gestión de cupos');
    } else {
      this.sectionTitle.set('Dashboard Administrativo');
      this.sectionSubtitle.set('Métricas generales y estado del gimnasio');
    }
  }
}
