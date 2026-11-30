import { Injectable, signal, computed } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Observable, tap, catchError, throwError } from 'rxjs';
import { environment } from '../../../environments/environment';
import { LoginRequest, AuthResponse, UserSession } from '../models/auth.models';

const TOKEN_KEY = 'fitfactory_jwt_token';
const USER_KEY = 'fitfactory_user_session';

/**
 * Servicio central de autenticación de FitFactoryWeb.
 *
 * Estrategia de almacenamiento:
 * - Emplea sessionStorage para almacenar el token JWT y los datos de sesión básica.
 * - Limitación documentada: Al tratarse de almacenamiento en el cliente (Browser Storage),
 *   existe exposición en caso de vulnerabilidades XSS en la SPA. Es la solución adecuada
 *   frente al contrato API actual del backend (que no emite cookies HttpOnly).
 * - sessionStorage asegura que al cerrar la pestaña/navegador la sesión se destruye
 *   y no persiste indefinidamente en disco.
 * - No se almacenan contraseñas y los tokens nunca se imprimen en logs.
 */
@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private readonly apiUrl = environment.apiUrl;

  // Estado reactivo mediante Signals de Angular
  readonly currentUser = signal<UserSession | null>(this.getInitialUser());
  readonly isAuthenticated = computed(() => this.currentUser() !== null);
  readonly isAdmin = computed(() => {
    const user = this.currentUser();
    return user ? user.roles.includes('ROLE_ADMIN') : false;
  });
  readonly isCliente = computed(() => {
    const user = this.currentUser();
    return user ? user.roles.includes('ROLE_CLIENTE') : false;
  });

  constructor(private http: HttpClient) {}

  /**
   * Envía credenciales a POST /api/auth/login.
   */
  login(credentials: LoginRequest): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${this.apiUrl}/auth/login`, credentials).pipe(
      tap((response) => {
        this.handleAuthSuccess(response);
      }),
      catchError((error: HttpErrorResponse) => {
        return throwError(() => error);
      })
    );
  }

  /**
   * Cierra la sesión activa y limpia el almacenamiento del cliente.
   */
  logout(): void {
    if (typeof window !== 'undefined' && window.sessionStorage) {
      sessionStorage.removeItem(TOKEN_KEY);
      sessionStorage.removeItem(USER_KEY);
    }
    this.currentUser.set(null);
  }

  /**
   * Retorna el token JWT activo o null si no existe.
   */
  getToken(): string | null {
    if (typeof window !== 'undefined' && window.sessionStorage) {
      return sessionStorage.getItem(TOKEN_KEY);
    }
    return null;
  }

  /**
   * Procesa la respuesta exitosa del backend y actualiza Signals.
   */
  private handleAuthSuccess(response: AuthResponse): void {
    if (!response || !response.token) {
      return;
    }

    const session: UserSession = {
      id: response.id,
      nombre: response.nombre,
      email: response.email,
      roles: response.roles || [],
    };

    if (typeof window !== 'undefined' && window.sessionStorage) {
      sessionStorage.setItem(TOKEN_KEY, response.token);
      sessionStorage.setItem(USER_KEY, JSON.stringify(session));
    }

    this.currentUser.set(session);
  }

  /**
   * Recupera la sesión al recargar la página.
   */
  private getInitialUser(): UserSession | null {
    if (typeof window !== 'undefined' && window.sessionStorage) {
      const stored = sessionStorage.getItem(USER_KEY);
      if (stored) {
        try {
          return JSON.parse(stored) as UserSession;
        } catch {
          sessionStorage.removeItem(USER_KEY);
          sessionStorage.removeItem(TOKEN_KEY);
        }
      }
    }
    return null;
  }
}
