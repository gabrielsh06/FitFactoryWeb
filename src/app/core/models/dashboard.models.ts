/**
 * Modelos administrativos para Socios, Accesos y Clases.
 */

export interface UsuarioAdminDTO {
  id: number;
  nombre: string;
  email: string;
  telefono?: string;
  roles: string[];
  estadoActivo: boolean;
  fechaCreacion?: string;
}

export interface AdminAccesosStatsDTO {
  fecha: string;
  totalAccesos: number;
  accesosPermitidos: number;
  accesosRechazados: number;
}

export interface ClaseDTO {
  id: number;
  titulo: string;
  categoria: string;
  fechaHoraInicio: string;
  fechaHoraFin: string;
  sala: string;
  cuposTotales: number;
  cuposOcupados: number;
  cuposDisponibles: number;
  nombreEntrenador: string;
  reservadaPorMi?: boolean;
}
