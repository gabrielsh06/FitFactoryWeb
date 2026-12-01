import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { EMPTY, Observable, expand, map, reduce } from 'rxjs';
import { environment } from '../../../environments/environment';
import { UsuarioAdminDTO, AdminAccesosStatsDTO, ClaseDTO } from '../models/dashboard.models';

interface PageResponse<T> {
  content?: T[];
  number?: number;
  totalPages?: number;
}

@Injectable({
  providedIn: 'root'
})
export class DashboardService {
  private readonly apiUrl = environment.apiUrl;

  constructor(private http: HttpClient) {}

  /**
   * Obtiene todos los usuarios del sistema paginado (ROLE_ADMIN).
   */
  obtenerUsuarios(): Observable<UsuarioAdminDTO[]> {
    return this.obtenerTodos<UsuarioAdminDTO>(`${this.apiUrl}/admin/usuarios`);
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
   * Obtiene todas las clases disponibles desde el backend paginado.
   */
  obtenerClases(): Observable<ClaseDTO[]> {
    return this.obtenerTodos<ClaseDTO>(`${this.apiUrl}/clases`);
  }

  private obtenerTodos<T>(url: string): Observable<T[]> {
    const pageSize = 100;
    const cargarPagina = (page: number) => this.http.get<PageResponse<T> | T[]>(url, {
      params: new HttpParams()
        .set('page', page.toString())
        .set('size', pageSize.toString())
    });

    return cargarPagina(0).pipe(
      expand((respuesta) => {
        if (Array.isArray(respuesta)) {
          return EMPTY;
        }

        const paginaActual = respuesta.number ?? 0;
        const totalPaginas = respuesta.totalPages ?? 1;
        return paginaActual + 1 < totalPaginas
          ? cargarPagina(paginaActual + 1)
          : EMPTY;
      }),
      map((respuesta) => Array.isArray(respuesta) ? respuesta : respuesta.content ?? []),
      reduce((todos, contenido) => todos.concat(contenido), [] as T[])
    );
  }
}
