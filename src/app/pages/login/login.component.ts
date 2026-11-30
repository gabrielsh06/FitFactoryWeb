import { Component, signal, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { BadgeComponent } from '../../shared/components/badge/badge.component';

@Component({
  selector: 'app-login-page',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, BadgeComponent],
  template: `
    <div class="login-wrapper">
      <!-- Glow ambiental superior con gradiente azul idéntico a bienvenido.tsx -->
      <div class="ambient-glow" aria-hidden="true"></div>

      <div class="login-card">
        <!-- Header con Identidad FitFactory -->
        <div class="login-header">
          <div class="logo-box">
            <span class="logo-glyph">F</span>
          </div>
          <div class="brand-titles">
            <h1 class="brand-name">FITFACTORY</h1>
            <span class="brand-sub">PORTAL ADMINISTRATIVO</span>
          </div>
          <div class="status-badge">
            <app-badge variant="admin" text="ACCESO RESTRINGIDO" [showDot]="true"></app-badge>
          </div>
        </div>

        <p class="login-instructions">
          Ingresa tus credenciales para acceder al portal de FitFactory según tu rol (Administrador o Cliente).
        </p>

        <!-- Mensajes de Error contextuales -->
        <div class="alert-box alert-error" *ngIf="errorMessage()" role="alert">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <circle cx="12" cy="12" r="10"></circle>
            <line x1="12" y1="8" x2="12" y2="12"></line>
            <line x1="12" y1="16" x2="12.01" y2="16"></line>
          </svg>
          <span>{{ errorMessage() }}</span>
        </div>

        <!-- Formulario Reactivo de Login -->
        <form [formGroup]="loginForm" (ngSubmit)="onSubmit()" class="login-form" novalidate>
          <!-- Campo Correo Electrónico -->
          <div class="form-group">
            <label for="email" class="form-label">Correo electrónico</label>
            <div class="input-wrapper" [class.input-invalid]="isFieldInvalid('email')">
              <span class="input-icon" aria-hidden="true">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"></path>
                  <polyline points="22,6 12,13 2,6"></polyline>
                </svg>
              </span>
              <input
                id="email"
                type="email"
                formControlName="email"
                placeholder="admin@fitfactory.com"
                autocomplete="email"
                class="form-input"
                [attr.aria-invalid]="isFieldInvalid('email')"
              />
            </div>
            <span class="field-error" *ngIf="isFieldInvalid('email')">
              Por favor ingresa un correo electrónico válido.
            </span>
          </div>

          <!-- Campo Contraseña con Toggle Show/Hide -->
          <div class="form-group">
            <label for="password" class="form-label">Contraseña</label>
            <div class="input-wrapper" [class.input-invalid]="isFieldInvalid('password')">
              <span class="input-icon" aria-hidden="true">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect>
                  <path d="M7 11V7a5 5 0 0 1 10 0v4"></path>
                </svg>
              </span>
              <input
                id="password"
                [type]="showPassword() ? 'text' : 'password'"
                formControlName="password"
                placeholder="••••••••"
                autocomplete="current-password"
                class="form-input"
                [attr.aria-invalid]="isFieldInvalid('password')"
              />
              <button
                type="button"
                class="toggle-pwd-btn"
                (click)="toggleShowPassword()"
                [attr.aria-label]="showPassword() ? 'Ocultar contraseña' : 'Ver contraseña'">
                <!-- Icono de ojo / ojo tachado -->
                <svg *ngIf="!showPassword()" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path>
                  <circle cx="12" cy="12" r="3"></circle>
                </svg>
                <svg *ngIf="showPassword()" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"></path>
                  <line x1="1" y1="1" x2="23" y2="23"></line>
                </svg>
              </button>
            </div>
            <span class="field-error" *ngIf="isFieldInvalid('password')">
              La contraseña debe tener al menos 6 caracteres.
            </span>
          </div>

          <!-- Botón de Envío (Estilo White Button de FitFactoryMobile) -->
          <button
            type="submit"
            class="submit-btn"
            [disabled]="loading()">
            <span class="spinner" *ngIf="loading()" aria-hidden="true"></span>
            <span>{{ loading() ? 'AUTENTICANDO...' : 'INICIAR SESIÓN' }}</span>
            <svg *ngIf="!loading()" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
              <line x1="5" y1="12" x2="19" y2="12"></line>
              <polyline points="12 5 19 12 12 19"></polyline>
            </svg>
          </button>
        </form>

        <div class="login-footer">
          <span>FitFactory Gym Management System © 2026</span>
          <span class="security-notice">Conexión cifrada TLS / JWT Stateless</span>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .login-wrapper {
      min-height: 100vh;
      width: 100vw;
      background-color: var(--bg-root);
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 24px;
      position: relative;
      overflow: hidden;
    }

    /* Halo azul ambiental de fondo */
    .ambient-glow {
      position: absolute;
      top: -150px;
      left: 50%;
      transform: translateX(-50%);
      width: 700px;
      height: 450px;
      background: radial-gradient(circle, rgba(26, 74, 255, 0.22) 0%, rgba(13, 42, 110, 0.08) 50%, transparent 70%);
      pointer-events: none;
      filter: blur(40px);
    }

    .login-card {
      background-color: var(--bg-surface);
      border: 1px solid var(--border-subtle);
      border-radius: var(--radius-card-featured);
      padding: 44px 40px;
      max-width: 460px;
      width: 100%;
      display: flex;
      flex-direction: column;
      gap: 22px;
      box-shadow: 0 12px 40px rgba(0, 0, 0, 0.55), 0 0 1px rgba(255, 255, 255, 0.1);
      position: relative;
      z-index: 10;
    }

    .login-header {
      display: flex;
      flex-direction: column;
      align-items: center;
      text-align: center;
      gap: 12px;
    }

    .logo-box {
      width: 56px;
      height: 56px;
      border-radius: 18px;
      background: linear-gradient(135deg, var(--color-primary), #0d2a6e);
      border: 1px solid var(--color-primary-light);
      display: flex;
      align-items: center;
      justify-content: center;
      box-shadow: 0 4px 18px var(--color-primary-glow);
    }

    .logo-glyph {
      font-size: 1.8rem;
      font-weight: 900;
      color: #ffffff;
    }

    .brand-titles {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 2px;
    }

    .brand-name {
      font-size: 1.5rem;
      font-weight: 900;
      letter-spacing: 0.12em;
      color: #ffffff;
      margin: 0;
    }

    .brand-sub {
      font-size: 0.72rem;
      font-weight: 700;
      letter-spacing: 0.18em;
      color: var(--color-primary-light);
    }

    .login-instructions {
      font-size: 0.88rem;
      color: var(--text-secondary);
      text-align: center;
      line-height: 1.5;
      margin: 0;
    }

    /* Mensajes de Alerta */
    .alert-box {
      display: flex;
      align-items: center;
      gap: 10px;
      padding: 12px 14px;
      border-radius: var(--radius-md);
      font-size: 0.85rem;
      font-weight: 500;
      line-height: 1.4;
    }

    .alert-error {
      background-color: var(--color-error-bg);
      color: var(--color-error);
      border: 1px solid var(--color-error-border);
    }

    /* Formulario */
    .login-form {
      display: flex;
      flex-direction: column;
      gap: 18px;
    }

    .form-group {
      display: flex;
      flex-direction: column;
      gap: 6px;
    }

    .form-label {
      font-size: 0.82rem;
      font-weight: 600;
      color: var(--text-secondary);
      letter-spacing: 0.02em;
    }

    .input-wrapper {
      display: flex;
      align-items: center;
      background-color: rgba(255, 255, 255, 0.05);
      border: 1px solid var(--border-input);
      border-radius: var(--radius-input);
      padding: 0 16px;
      transition: all 0.2s ease;
    }

    .input-wrapper:focus-within {
      border-color: var(--color-primary-light);
      background-color: rgba(255, 255, 255, 0.08);
      box-shadow: 0 0 0 3px var(--color-primary-glow);
    }

    .input-wrapper.input-invalid {
      border-color: var(--color-error);
      box-shadow: 0 0 0 2px var(--color-error-bg);
    }

    .input-icon {
      color: var(--text-tertiary);
      display: flex;
      align-items: center;
      margin-right: 10px;
    }

    .form-input {
      flex: 1;
      height: 48px;
      background: transparent;
      border: none;
      color: #ffffff;
      font-size: 0.95rem;
      outline: none;
      font-family: inherit;
    }

    .form-input::placeholder {
      color: var(--text-tertiary);
    }

    .toggle-pwd-btn {
      color: var(--text-secondary);
      padding: 6px;
      display: flex;
      align-items: center;
      justify-content: center;
      transition: color 0.2s;
    }

    .toggle-pwd-btn:hover {
      color: #ffffff;
    }

    .field-error {
      font-size: 0.78rem;
      color: var(--color-error);
      font-weight: 500;
      padding-left: 8px;
    }

    /* Botón Submit */
    .submit-btn {
      height: 52px;
      margin-top: 6px;
      background-color: var(--color-btn-primary-bg);
      color: var(--color-btn-primary-text);
      font-size: 0.9rem;
      font-weight: 800;
      letter-spacing: 0.06em;
      border-radius: var(--radius-pill);
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 10px;
      transition: all 0.2s ease;
      box-shadow: 0 4px 14px rgba(0, 0, 0, 0.35);
    }

    .submit-btn:hover:not(:disabled) {
      background-color: var(--color-btn-primary-hover);
      transform: translateY(-2px);
      box-shadow: 0 6px 20px rgba(0, 0, 0, 0.5);
    }

    .submit-btn:disabled {
      opacity: 0.65;
      cursor: not-allowed;
      transform: none;
    }

    .spinner {
      width: 18px;
      height: 18px;
      border: 2px solid rgba(17, 17, 17, 0.25);
      border-top-color: #111111;
      border-radius: 50%;
      animation: spin 0.8s linear infinite;
    }

    @keyframes spin {
      to { transform: rotate(360deg); }
    }

    .login-footer {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 4px;
      text-align: center;
      font-size: 0.72rem;
      color: var(--text-tertiary);
      border-top: 1px solid var(--border-card);
      padding-top: 18px;
    }

    .security-notice {
      color: var(--color-primary-light);
      font-weight: 600;
    }

    @media (max-width: 500px) {
      .login-card {
        padding: 32px 20px;
      }
    }
  `]
})
export class LoginPageComponent {
  private fb = inject(FormBuilder);
  private authService = inject(AuthService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);

  readonly loginForm = this.fb.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(6)]],
  });

  readonly showPassword = signal<boolean>(false);
  readonly loading = signal<boolean>(false);
  readonly errorMessage = signal<string | null>(null);

  constructor() {
    // Si viene redirigido con queryParams
    const queryError = this.route.snapshot.queryParams['error'];
    if (queryError === 'session_expired') {
      this.errorMessage.set('Tu sesión ha expirado. Por favor, ingresa de nuevo.');
    } else if (queryError === 'unauthorized_role') {
      this.errorMessage.set('Acceso denegado: Se requiere el rol de Administrador.');
    }
  }

  toggleShowPassword(): void {
    this.showPassword.update(val => !val);
  }

  isFieldInvalid(fieldName: string): boolean {
    const field = this.loginForm.get(fieldName);
    return !!(field && field.invalid && (field.dirty || field.touched));
  }

  onSubmit(): void {
    if (this.loginForm.invalid) {
      this.loginForm.markAllAsTouched();
      return;
    }

    this.errorMessage.set(null);
    this.loading.set(true);

    const { email, password } = this.loginForm.getRawValue();

    this.authService.login({
      email: email!.trim(),
      password: password!
    }).subscribe({
      next: (response) => {
        this.loading.set(false);
        const roles = response.roles || [];

        // Redirige según el rol real del usuario (ADMIN o CLIENTE)
        if (roles.includes('ROLE_ADMIN')) {
          const returnUrl = this.route.snapshot.queryParams['returnUrl'] || '/dashboard';
          this.router.navigateByUrl(returnUrl);
          return;
        }

        if (roles.includes('ROLE_CLIENTE')) {
          this.router.navigateByUrl('/cliente/reservas');
          return;
        }

        // El usuario existe pero no tiene un rol permitido para este portal (e.g. solo ROLE_ENTRENADOR)
        this.authService.logout();
        this.errorMessage.set('Acceso restringido: Tu cuenta no tiene permisos para este portal.');
      },
      error: (error) => {
        this.loading.set(false);
        if (error.status === 401 || error.status === 400) {
          this.errorMessage.set('Credenciales incorrectas. Verifica tu correo y contraseña.');
        } else if (error.status === 403) {
          this.errorMessage.set('Acceso denegado por el servidor.');
        } else if (error.status === 0) {
          this.errorMessage.set('No se pudo conectar con el servidor. Verifica que FitFactoryBackend esté ejecutándose.');
        } else {
          this.errorMessage.set('Ocurrió un error inesperado al procesar la solicitud.');
        }
      }
    });
  }
}
