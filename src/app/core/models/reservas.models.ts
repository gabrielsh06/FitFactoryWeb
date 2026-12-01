/**
 * Modelos de reservas y análisis de no-show administrativo.
 */

export type NivelRiesgo = 'ALTO' | 'MEDIO' | 'BAJO';

/**
 * Umbrales de clasificación de riesgo (definidos por el backend/modelo):
 * - ALTO: probabilidad de no-show >= 60%
 * - MEDIO: probabilidad de no-show >= 43%
 * - BAJO: probabilidad de no-show < 43%
 */
export const UMBRAL_RIESGO_ALTO = 0.60;
export const UMBRAL_RIESGO_MEDIO = 0.43;

/** Reserva de clase del usuario autenticado, sin datos de predicción. */
export interface ReservaDTO {
  id: number;
  claseId: number;
  tituloClase: string;
  categoria: string;
  fechaHoraInicio: string;
  fechaHoraFin?: string;
  sala: string;
  estado: string;
  fechaReserva?: string;
}

/**
 * Resumen de riesgo no-show por clase (panel de administración, solo ROLE_ADMIN).
 * Mapeado de ClaseNoShowResumenResponse del backend.
 */
export interface ClaseNoShowResumen {
  claseId: number;
  tituloClase: string;
  categoria: string;
  fechaHoraInicio: string;
  cuposTotales: number;
  /** Personas inscritas confirmadas en la clase. */
  inscritosConfirmados: number;
  cuposDisponibles: number;
  /** Solo reservas con riesgo ALTO (no se suma medio ni bajo). */
  faltasProbables: number;
  riesgoMedio: number;
  riesgoBajo: number;
  prediccionesFallback: number;
  prediccionesPendientes: number;
}

export interface ClienteNoShowDetalleDTO {
  reservaId: number;
  nombreCliente: string;
  probNoshow: number | null;
  nivelRiesgo: NivelRiesgo | null;
  prediccionFallback: boolean | null;
  fechaPrediccion: string | null;
}

/**
 * Respuesta genérica de mensaje del backend (MessageResponse).
 */
export interface MessageResponse {
  message: string;
  success?: boolean;
}

/**
 * Clasifica el nivel de riesgo a partir de la probabilidad de no-show (0 a 1).
 */
export function clasificarNivelRiesgo(probNoshow: number): NivelRiesgo {
  const probabilidad = probNoshow ?? 0;
  if (probabilidad >= UMBRAL_RIESGO_ALTO) return 'ALTO';
  if (probabilidad >= UMBRAL_RIESGO_MEDIO) return 'MEDIO';
  return 'BAJO';
}

/**
 * Interpreta prediccionAsistio: 0 = posible falta, 1 = asistencia prevista.
 */
export function interpretarPrediccionAsistio(prediccionAsistio: number): string {
  return prediccionAsistio === 1 ? 'Asistencia prevista' : 'Posible falta';
}

/**
 * Formatea probNoshow como porcentaje entero (multiplicado por 100).
 */
export function formatearProbNoshow(probNoshow: number): string {
  return `${Math.round(((probNoshow ?? 0) * 100) * 10) / 10}%`;
}

/**
 * Variante de badge para un nivel de riesgo.
 */
export function badgeVariantParaNivel(nivelRiesgo: NivelRiesgo): 'error' | 'admin' | 'exito' {
  switch (nivelRiesgo) {
    case 'ALTO':
      return 'error';
    case 'MEDIO':
      return 'admin';
    case 'BAJO':
      return 'exito';
  }
}
