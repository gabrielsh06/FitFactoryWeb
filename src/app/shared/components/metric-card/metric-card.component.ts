import { Component, input } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-metric-card',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="metric-card" [class.highlight]="highlight()">
      <div class="card-header">
        <span class="card-title">{{ title() }}</span>
        <div class="icon-box" *ngIf="iconType()">
          <!-- SVG Icono configurable según iconType -->
          <ng-container [ngSwitch]="iconType()">
            <!-- Socios / Personas -->
            <svg *ngSwitchCase="'users'" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/>
              <circle cx="9" cy="7" r="4"/>
              <path d="M22 21v-2a4 4 0 0 0-3-3.87"/>
              <path d="M16 3.13a4 4 0 0 1 0 7.75"/>
            </svg>
            <!-- Check / Accesos -->
            <svg *ngSwitchCase="'check'" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/>
              <polyline points="22 4 12 14.01 9 11.01"/>
            </svg>
            <!-- Calendario / Clases -->
            <svg *ngSwitchCase="'calendar'" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <rect x="3" y="4" width="18" height="18" rx="2" ry="2"/>
              <line x1="16" y1="2" x2="16" y2="6"/>
              <line x1="8" y1="2" x2="8" y2="6"/>
              <line x1="3" y1="10" x2="21" y2="10"/>
            </svg>
            <!-- Actividad / Gráfico -->
            <svg *ngSwitchCase="'activity'" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/>
            </svg>
            <!-- Default genérico -->
            <svg *ngSwitchDefault width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <circle cx="12" cy="12" r="10"/>
              <line x1="12" y1="8" x2="12" y2="12"/>
              <line x1="12" y1="16" x2="12.01" y2="16"/>
            </svg>
          </ng-container>
        </div>
      </div>

      <div class="card-body">
        <span class="card-value">{{ value() }}</span>
        <span class="card-subtitle" *ngIf="subtitle()">{{ subtitle() }}</span>
      </div>

      <div class="card-footer" *ngIf="trend() || footerText()">
        <span class="trend-badge" *ngIf="trend()" [class.trend-up]="trendPositive()" [class.trend-down]="!trendPositive()">
          {{ trendPositive() ? '↑' : '↓' }} {{ trend() }}
        </span>
        <span class="footer-text" *ngIf="footerText()">{{ footerText() }}</span>
      </div>
    </div>
  `,
  styles: [`
    :host {
      display: block;
      width: 100%;
    }

    .metric-card {
      background-color: var(--bg-card);
      border: 1px solid var(--border-card);
      border-radius: var(--radius-card-featured);
      padding: 22px;
      display: flex;
      flex-direction: column;
      gap: 14px;
      transition: transform 0.2s ease, border-color 0.2s ease, box-shadow 0.2s ease;
    }

    .metric-card:hover {
      border-color: rgba(255, 255, 255, 0.14);
      background-color: var(--bg-card-hover);
      transform: translateY(-2px);
      box-shadow: var(--shadow-sm);
    }

    .metric-card.highlight {
      border-color: var(--color-primary);
      background: linear-gradient(135deg, rgba(26, 74, 255, 0.12), rgba(255, 255, 255, 0.02));
      box-shadow: var(--shadow-primary);
    }

    .card-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
    }

    .card-title {
      font-size: 0.85rem;
      font-weight: 600;
      color: var(--text-secondary);
      letter-spacing: 0.03em;
      text-transform: uppercase;
    }

    .icon-box {
      width: 38px;
      height: 38px;
      border-radius: var(--radius-md);
      background: rgba(255, 255, 255, 0.06);
      border: 1px solid var(--border-card);
      color: var(--color-primary-light);
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .card-body {
      display: flex;
      flex-direction: column;
      gap: 4px;
    }

    .card-value {
      font-size: 2rem;
      font-weight: 800;
      color: var(--text-primary);
      letter-spacing: -0.02em;
      line-height: 1.1;
    }

    .card-subtitle {
      font-size: 0.85rem;
      color: var(--text-secondary);
    }

    .card-footer {
      display: flex;
      align-items: center;
      gap: 8px;
      padding-top: 8px;
      border-top: 1px solid var(--border-card);
      font-size: 0.8rem;
    }

    .trend-badge {
      font-weight: 700;
      padding: 2px 6px;
      border-radius: var(--radius-sm);
      display: inline-flex;
      align-items: center;
      gap: 2px;
    }

    .trend-up {
      color: var(--color-success);
      background: var(--color-success-bg);
    }

    .trend-down {
      color: var(--color-error);
      background: var(--color-error-bg);
    }

    .footer-text {
      color: var(--text-tertiary);
    }
  `]
})
export class MetricCardComponent {
  readonly title = input.required<string>();
  readonly value = input.required<string | number>();
  readonly subtitle = input<string>();
  readonly iconType = input<'users' | 'check' | 'calendar' | 'activity' | 'default'>();
  readonly trend = input<string>();
  readonly trendPositive = input<boolean>(true);
  readonly footerText = input<string>();
  readonly highlight = input<boolean>(false);
}
