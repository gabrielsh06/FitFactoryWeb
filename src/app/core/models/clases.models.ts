/**
 * Modelo representativo de una Clase en el panel administrativo de FitFactory.
 */
export interface ClaseAdmin {
  id: number;
  titulo: string;
  categoria: string;
  nombreEntrenador?: string;
  entrenadorId?: number;
  sala: string;
  fechaHoraInicio: string;
  fechaHoraFin: string;
  cuposTotales: number;
  cuposOcupados: number;
  cuposDisponibles: number;
  estado?: 'PROGRAMADA' | 'EN_CURSO' | 'FINALIZADA' | 'CANCELADA';
  reservadaPorMi?: boolean;
}

/**
 * DTO para la creación y edición de clases (ClaseRequest de Spring Boot).
 */
export interface ClaseFormData {
  entrenadorId: number;
  titulo: string;
  categoria: string;
  fechaHoraInicio: string; // ISO 8601 string: YYYY-MM-DDTHH:mm:ss
  fechaHoraFin: string;    // ISO 8601 string: YYYY-MM-DDTHH:mm:ss
  sala: string;
  cuposTotales: number;
}

/**
 * Opción de instructor/entrenador para dropdowns.
 */
export interface EntrenadorOption {
  id: number;
  nombre: string;
  email: string;
}

/**
 * Métricas rápidas de gestión de clases y aforo.
 */
export interface ClasesStats {
  clasesHoy: number;
  tasaOcupacionPromedio: number;
  cuposTotalesDisponibles: number;
  totalClasesActivas: number;
}
