import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { environment } from '../../../environments/environment';
import { UsuarioAdminDTO, AdminAccesosStatsDTO, ClaseDTO } from '../models/dashboard.models';

@Injectable({
  providedIn: 'root'
})
export class DashboardService {
  private readonly apiUrl = environment.apiUrl;

  constructor(private http: HttpClient) {}

  /**
   * Obtiene la lista completa de usuarios del sistema (ROLE_ADMIN).
   */
  obtenerUsuarios(): Observable<UsuarioAdminDTO[]> {
    return this.http.get<UsuarioAdminDTO[]>(`${this.apiUrl}/admin/usuarios`);
  }

  /**
   * Obtiene estadísticas globales de accesos/asistencias del gimnasio (ROLE_ADMIN).
   */
  obtenerEstadisticasAccesos(fecha?: string): Observable<AdminAccesosStatsDTO> {
    let params = new HttpParams();
    if (fecha) {
      params = params.set('fecha', fecha);
    }
    return this.http.get<AdminAccesosStatsDTO>(`${this.apiUrl}/admin/usuarios/accesos/stats`, { params });
  }

  /**
   * Obtiene las clases programadas para la semana actual.
   */
  obtenerClases(): Observable<ClaseDTO[]> {
    return this.http.get<ClaseDTO[] | { content?: ClaseDTO[] }>(`${this.apiUrl}/clases`).pipe(
      map((respuesta) => {
        if (Array.isArray(respuesta)) {
          return respuesta;
        }
        return Array.isArray(respuesta?.content) ? respuesta.content : [];
      })
    );
  }
}
