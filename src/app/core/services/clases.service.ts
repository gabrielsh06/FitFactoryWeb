import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { environment } from '../../../environments/environment';
import { ClaseAdmin, ClaseFormData, EntrenadorOption } from '../models/clases.models';
import { PageResponse } from '../models/socios.models';

@Injectable({
  providedIn: 'root'
})
export class ClasesService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = environment.apiUrl;

  /**
   * Obtiene la lista paginada de clases desde Spring Data JPA.
   * Endpoint: GET /api/clases?page=0&size=10&sort=fechaHoraInicio,asc
   */
  getClases(
    page: number = 0,
    size: number = 10,
    sort: string = 'fechaHoraInicio,asc'
  ): Observable<PageResponse<ClaseAdmin>> {
    const params = new HttpParams()
      .set('page', page.toString())
      .set('size', size.toString())
      .set('sort', sort);

    return this.http.get<any>(`${this.apiUrl}/clases`, { params }).pipe(
      map(res => {
        if (res && res.content) {
          const content = res.content.map((c: any) => this.normalizarClase(c));
          return {
            ...res,
            content
          };
        }
        if (Array.isArray(res)) {
          const content = res.map((c: any) => this.normalizarClase(c));
          return {
            content,
            totalElements: content.length,
            totalPages: 1,
            size,
            number: page,
            first: true,
            last: true,
            empty: content.length === 0,
            numberOfElements: content.length
          };
        }
        return {
          content: [],
          totalElements: 0,
          totalPages: 0,
          size,
          number: page,
          first: true,
          last: true,
          empty: true,
          numberOfElements: 0
        };
      })
    );
  }

  /**
   * Crea una nueva clase en el catálogo (ROLE_ADMIN o ROLE_ENTRENADOR).
   * Endpoint: POST /api/clases
   */
  crearClase(data: ClaseFormData): Observable<ClaseAdmin> {
    return this.http.post<any>(`${this.apiUrl}/clases`, data).pipe(
      map(res => this.normalizarClase(res))
    );
  }

  /**
   * Actualiza los datos de una clase programada.
   * Endpoint: PUT /api/clases/{id}
   */
  actualizarClase(id: number, data: ClaseFormData): Observable<ClaseAdmin> {
    return this.http.put<any>(`${this.apiUrl}/clases/${id}`, data).pipe(
      map(res => this.normalizarClase(res))
    );
  }

  /**
   * Cancela o elimina una clase del itinerario.
   * Endpoint: DELETE /api/clases/{id}
   */
  cancelarClase(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/clases/${id}`);
  }

  /**
   * Obtiene la lista de usuarios con rol de entrenador para asignación en el formulario.
   * Endpoint: GET /api/admin/usuarios
   */
  getEntrenadores(): Observable<EntrenadorOption[]> {
    return this.http.get<any>(`${this.apiUrl}/admin/usuarios`).pipe(
      map(res => {
        const usuarios = Array.isArray(res) ? res : (res?.content || []);
        const entrenadores = usuarios
          .filter((u: any) => u.roles && (u.roles.includes('ROLE_ENTRENADOR') || u.roles.includes('ROLE_ADMIN')))
          .map((u: any) => ({
            id: u.id,
            nombre: u.nombre,
            email: u.email
          }));

        return entrenadores.length > 0
          ? entrenadores
          : [];
      })
    );
  }

  private normalizarClase(c: any): ClaseAdmin {
    const ahora = new Date().getTime();
    const inicio = new Date(c.fechaHoraInicio).getTime();
    const fin = new Date(c.fechaHoraFin).getTime();

    let estado: 'PROGRAMADA' | 'EN_CURSO' | 'FINALIZADA' | 'CANCELADA' = 'PROGRAMADA';
    if (c.estado) {
      estado = c.estado;
    } else if (ahora >= inicio && ahora <= fin) {
      estado = 'EN_CURSO';
    } else if (ahora > fin) {
      estado = 'FINALIZADA';
    }

    return {
      id: c.id,
      titulo: c.titulo,
      categoria: c.categoria || 'Fitness',
      nombreEntrenador: c.nombreEntrenador || 'Staff FitFactory',
      entrenadorId: c.entrenadorId,
      sala: c.sala || 'Sala Principal',
      fechaHoraInicio: c.fechaHoraInicio,
      fechaHoraFin: c.fechaHoraFin,
      cuposTotales: c.cuposTotales || 20,
      cuposOcupados: c.cuposOcupados || 0,
      cuposDisponibles: c.cuposDisponibles !== undefined ? c.cuposDisponibles : Math.max(0, (c.cuposTotales || 20) - (c.cuposOcupados || 0)),
      estado,
      reservadaPorMi: Boolean(c.reservadaPorMi)
    };
  }
}
