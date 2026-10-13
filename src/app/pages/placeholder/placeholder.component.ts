import { Component, input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { BadgeComponent } from '../../shared/components/badge/badge.component';

@Component({
  selector: 'app-placeholder-page',
  standalone: true,
  imports: [CommonModule, BadgeComponent],
  template: `
    <div class="placeholder-container">
      <div class="placeholder-card">
        <div class="icon-circle">
          <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/>
          </svg>
        </div>

        <div class="badge-slot">
          <app-badge variant="admin" [text]="faseTarget()"></app-badge>
        </div>

        <h2 class="title">{{ moduleName() }}</h2>
        <p class="desc">{{ description() }}</p>

        <div class="info-box">
          <span class="info-label">ESTADO DEL MÓDULO:</span>
          <span class="info-val">Estructura y ruta preparada en el layout. Conexión de backend programada para su fase específica.</span>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .placeholder-container {
      display: flex;
      justify-content: center;
      align-items: center;
      min-height: 400px;
      padding: 20px;
    }

    .placeholder-card {
      background-color: var(--bg-surface);
      border: 1px solid var(--border-subtle);
      border-radius: var(--radius-card-featured);
      padding: 40px;
      max-width: 560px;
      width: 100%;
      text-align: center;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 16px;
      box-shadow: var(--shadow-card);
    }

    .icon-circle {
      width: 64px;
      height: 64px;
      border-radius: 50%;
      background: rgba(26, 74, 255, 0.15);
      border: 1px solid var(--color-primary-glow);
      color: var(--color-primary-light);
      display: flex;
      align-items: center;
      justify-content: center;
      margin-bottom: 4px;
    }

    .title {
      font-size: 1.4rem;
      font-weight: 800;
      color: #ffffff;
      margin: 0;
    }

    .desc {
      font-size: 0.9rem;
      color: var(--text-secondary);
      line-height: 1.5;
      margin: 0;
    }

    .info-box {
      margin-top: 10px;
      background: rgba(255, 255, 255, 0.03);
      border: 1px dashed var(--border-subtle);
      border-radius: var(--radius-md);
      padding: 14px 18px;
      display: flex;
      flex-direction: column;
      gap: 6px;
      text-align: left;
      width: 100%;
    }

    .info-label {
      font-size: 0.72rem;
      font-weight: 800;
      letter-spacing: 0.05em;
      color: var(--color-primary-light);
    }

    .info-val {
      font-size: 0.82rem;
      color: var(--text-tertiary);
    }
  `]
})
export class PlaceholderPageComponent {
  readonly moduleName = input.required<string>();
  readonly description = input.required<string>();
  readonly faseTarget = input.required<string>();
}
