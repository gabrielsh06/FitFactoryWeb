/**
 * Modelos y contratos de autenticación alineados con FitFactoryBackend (Spring Boot 3).
 */

export interface LoginRequest {
  email: string;
  password: string;
}

export interface AuthResponse {
  token: string;
  tipo?: string;
  id: number;
  nombre: string;
  email: string;
  roles: string[];
  planMembresia?: string;
  membresiaActiva?: boolean;
  peso?: number;
  altura?: number;
  imc?: number;
  objetivoFitness?: string;
}

export interface UserSession {
  id: number;
  nombre: string;
  email: string;
  roles: string[];
}
