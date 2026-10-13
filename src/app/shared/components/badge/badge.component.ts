import { Component, input } from '@angular/core';
import { CommonModule } from '@angular/common';

export type BadgeVariant = 'activo' | 'inactivo' | 'admin' | 'exito' | 'error' | 'neutral';

@Component({
  selector: 'app-badge',
  standalone: true,
  imports: [CommonModule],
  template: `
    <span class="badge" [ngClass]="'badge-' + variant()" [attr.aria-label]="text() || variant()">
      <span class="badge-dot" *ngIf="showDot()"></span>
      <ng-content>{{ text() }}</ng-content>
    </span>
  `,
  styles: [`
    :host {
      display: inline-flex;
      vertical-align: middle;
    }

    .badge {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      padding: 4px 10px;
      font-size: 0.75rem;
      font-weight: 700;
      letter-spacing: 0.03em;
      border-radius: var(--radius-sm);
      line-height: 1;
      border: 1px solid transparent;
      text-transform: uppercase;
      white-space: nowrap;
    }

    .badge-dot {
      width: 6px;
      height: 6px;
      border-radius: 50%;
      background-color: currentColor;
    }

    /* Variante Activo / Éxito */
    .badge-activo, .badge-exito {
      background-color: var(--color-success-bg);
      color: var(--color-success);
      border-color: var(--color-success-border);
    }

    /* Variante Inactivo / Error */
    .badge-inactivo, .badge-error {
      background-color: var(--color-error-bg);
      color: var(--color-error);
      border-color: var(--color-error-border);
    }

    /* Variante Rol Administrativo (Badge Azul idéntico a admin-usuarios.tsx) */
    .badge-admin {
      background-color: var(--color-badge-blue-bg);
      color: var(--color-badge-blue-text);
      border-color: var(--color-badge-blue-border);
    }

    /* Variante Neutral */
    .badge-neutral {
      background-color: rgba(255, 255, 255, 0.08);
      color: var(--text-secondary);
      border-color: var(--border-subtle);
    }
  `]
})
export class BadgeComponent {
  readonly variant = input<BadgeVariant>('neutral');
  readonly text = input<string>('');
  readonly showDot = input<boolean>(false);
}
