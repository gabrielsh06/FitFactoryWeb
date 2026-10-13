import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { PageResponse, SocioAdmin, ActualizarRolRequest, MessageResponse } from '../models/socios.models';

@Injectable({
  providedIn: 'root'
})
export class SociosService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = `${environment.apiUrl}/admin/usuarios`;

  /**
   * Obtiene la lista paginada de socios desde Spring Data JPA.
   *
   * @param page Índice de página (0-indexed).
   * @param size Cantidad de elementos por página.
   * @param sort Parámetro de ordenamiento (ej: 'id,desc').
   */
  getSocios(page: number = 0, size: number = 10, sort: string = 'id,desc'): Observable<PageResponse<SocioAdmin>> {
    let params = new HttpParams()
      .set('page', page.toString())
      .set('size', size.toString())
      .set('sort', sort);

    return this.http.get<PageResponse<SocioAdmin>>(this.apiUrl, { params });
  }

  /**
   * Alterna el estado activo/inactivo de un socio.
   * Endpoint backend: PATCH /api/admin/usuarios/{id}/toggle-estado
   */
  toggleEstado(id: number): Observable<MessageResponse> {
    return this.http.patch<MessageResponse>(`${this.apiUrl}/${id}/toggle-estado`, {});
  }

  /**
   * Actualiza el rol asignado a un usuario (ROLE_CLIENTE, ROLE_ENTRENADOR, ROLE_ADMIN).
   * Endpoint backend: PUT /api/admin/usuarios/{id}/rol
   */
  actualizarRol(id: number, rol: 'ROLE_CLIENTE' | 'ROLE_ENTRENADOR' | 'ROLE_ADMIN'): Observable<MessageResponse> {
    const payload: ActualizarRolRequest = { rol };
    return this.http.put<MessageResponse>(`${this.apiUrl}/${id}/rol`, payload);
  }
}
