/**
 * Interfaz genérica para mapear la paginación estándar de Spring Data (Page<T>).
 */
export interface PageResponse<T> {
  content: T[];
  totalElements: number;
  totalPages: number;
  size: number;
  number: number; // Índice 0-based de la página actual
  first: boolean;
  last: boolean;
  empty: boolean;
  numberOfElements: number;
}

/**
 * Modelo representativo del Socio/Usuario en el panel administrativo,
 * mapeado de UsuarioAdminResponse del backend.
 */
export interface SocioAdmin {
  id: number;
  nombre: string;
  email: string;
  telefono?: string;
  roles: string[]; // ["ROLE_CLIENTE", "ROLE_ENTRENADOR", "ROLE_ADMIN"]
  estadoActivo: boolean;
  fechaCreacion?: string;
}

/**
 * Request para actualizar rol en PUT /api/admin/usuarios/{id}/rol
 */
export interface ActualizarRolRequest {
  rol: 'ROLE_CLIENTE' | 'ROLE_ENTRENADOR' | 'ROLE_ADMIN';
}

/**
 * Respuesta genérica de mensaje del backend (MessageResponse)
 */
export interface MessageResponse {
  mensaje: string;
  success?: boolean;
}
