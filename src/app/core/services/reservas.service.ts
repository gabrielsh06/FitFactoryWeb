import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, catchError, of } from 'rxjs';
import { environment } from '../../../environments/environment';
import {
  ReservaDTO,
  ClaseNoShowResumen,
  ClienteNoShowDetalleDTO,
  MessageResponse,
} from '../models/reservas.models';

/**
 * Servicio de reservas para clientes y análisis de riesgo exclusivo para administradores.
 *
 * Todas las llamadas se realizan al backend Spring Boot (FitFactoryBackend).
 * Nunca se llama directamente al microservicio Python de predicción.
 */
@Injectable({
  providedIn: 'root',
})
export class ReservasService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = environment.apiUrl;

  /**
   * Crea una reserva en la clase indicada si hay cupos disponibles.
   * Devuelve los datos de la reserva; las predicciones no se exponen al cliente.
   * Endpoint: POST /api/reservas/{claseId}  (solo ROLE_CLIENTE)
   */
  reservarClase(claseId: number): Observable<ReservaDTO> {
    return this.http.post<ReservaDTO>(`${this.apiUrl}/reservas/${claseId}`, null);
  }

  /**
   * Lista el historial de reservas de clases del cliente autenticado.
   * Devuelve el historial de reservas del cliente autenticado.
   * Endpoint: GET /api/reservas/mis-reservas  (solo ROLE_CLIENTE)
   */
  getMisReservas(): Observable<ReservaDTO[]> {
    return this.http.get<ReservaDTO[]>(`${this.apiUrl}/reservas/mis-reservas`).pipe(
      catchError((err) => {
        console.error('Error al cargar mis reservas', err);
        return of([]);
      })
    );
  }

  /**
   * Obtiene la clase confirmada más próxima del usuario autenticado.
   * Puede retornar 204 No Content si no existe próxima reserva.
   * Endpoint: GET /api/reservas/proxima  (solo ROLE_CLIENTE)
   */
  getProximaReserva(): Observable<ReservaDTO | null> {
    return this.http.get<ReservaDTO>(`${this.apiUrl}/reservas/proxima`).pipe(
      catchError((err) => {
        if (err.status === 204) {
          return of(null);
        }
        console.error('Error al obtener la próxima reserva', err);
        return of(null);
      })
    );
  }

  /**
   * Cancela una reserva y libera el cupo de la clase.
   * Endpoint: DELETE /api/reservas/{reservaId}  (solo ROLE_CLIENTE)
   */
  cancelarReserva(reservaId: number): Observable<MessageResponse> {
    return this.http.delete<MessageResponse>(`${this.apiUrl}/reservas/${reservaId}`);
  }

  /**
   * Retorna el resumen de riesgo no-show de una clase para el panel administrativo.
   * Endpoint: GET /api/clases/{claseId}/resumen-no-show  (solo ROLE_ADMIN)
   */
  getResumenNoShow(claseId: number): Observable<ClaseNoShowResumen | null> {
    return this.http
      .get<ClaseNoShowResumen>(`${this.apiUrl}/clases/${claseId}/resumen-no-show`)
      .pipe(
        catchError((err) => {
          console.error(`Error al obtener resumen no-show de la clase ${claseId}`, err);
          return of(null);
        })
      );
  }

  getClientesNoShow(claseId: number): Observable<ClienteNoShowDetalleDTO[]> {
    return this.http.get<ClienteNoShowDetalleDTO[]>(
      `${this.apiUrl}/clases/${claseId}/clientes-no-show`
    );
  }
}
