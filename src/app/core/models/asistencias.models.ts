import { PageResponse } from './socios.models';

/**
 * Modelo representativo de una fila de registro de acceso / asistencia en el panel administrativo.
 */
export interface AsistenciaRegistro {
  id: number;
  usuarioId?: number;
  nombreCompleto: string;
  email?: string;
  planMembresia?: string;
  fechaHoraAcceso: string;
  accesoPermitido: boolean;
  observacion?: string;
}

/**
 * Métricas agregadas de asistencia para la recepción y control de acceso.
 */
export interface AsistenciasStats {
  fecha: string;
  totalAccesos: number;
  accesosPermitidos: number;
  accesosRechazados: number;
  porcentajeExito?: number;
  activosActualmente?: number;
  horaPico?: string;
}

/**
 * Payload para enviar validación de acceso al backend.
 * Compatible tanto con formato ID + timestamp como con string QR plano.
 */
export interface ValidarAccesoRequest {
  usuarioId: number;
  timestamp: number;
}

/**
 * Respuesta del backend al validar un acceso / escaneo QR.
 */
export interface ValidarAccesoResponse {
  permitido: boolean;
  nombre: string;
  planMembresia: string;
  mensajeCorto: string;
  observacion?: string;
}
