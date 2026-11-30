import { Routes } from '@angular/router';
import { AdminLayoutComponent } from './layout/admin-layout/admin-layout.component';
import { DashboardPageComponent } from './pages/dashboard/dashboard.component';
import { SociosPageComponent } from './pages/socios/socios.component';
import { AsistenciasPageComponent } from './pages/asistencias/asistencias.component';
import { ClasesPageComponent } from './pages/clases/clases.component';
import { LoginPageComponent } from './pages/login/login.component';
import { ClienteLayoutComponent } from './layout/cliente-layout/cliente-layout.component';
import { ClienteReservasPageComponent } from './pages/cliente/reservas/reservas.component';
import { ClienteClasesPageComponent } from './pages/cliente/clases/clases.component';
import { ClienteProximaPageComponent } from './pages/cliente/proxima/proxima.component';
import { adminGuard, publicGuard, clienteGuard } from './core/guards/auth.guard';

export const routes: Routes = [
  // Ruta pública: Login
  {
    path: 'login',
    component: LoginPageComponent,
    canActivate: [publicGuard],
    title: 'FitFactory - Iniciar Sesión',
  },

  // Rutas privadas de administrador (exige ROLE_ADMIN)
  {
    path: '',
    component: AdminLayoutComponent,
    canActivate: [adminGuard],
    children: [
      {
        path: '',
        redirectTo: 'dashboard',
        pathMatch: 'full',
      },
      {
        path: 'dashboard',
        component: DashboardPageComponent,
        title: 'FitFactory Admin - Dashboard',
      },
      {
        path: 'socios',
        component: SociosPageComponent,
        title: 'FitFactory Admin - Socios',
      },
      {
        path: 'asistencias',
        component: AsistenciasPageComponent,
        title: 'FitFactory Admin - Asistencias',
      },
      {
        path: 'clases',
        component: ClasesPageComponent,
        title: 'FitFactory Admin - Clases',
      },
    ],
  },

  // Rutas privadas del cliente (exige ROLE_CLIENTE)
  {
    path: 'cliente',
    component: ClienteLayoutComponent,
    canActivate: [clienteGuard],
    children: [
      {
        path: '',
        redirectTo: 'reservas',
        pathMatch: 'full',
      },
      {
        path: 'reservas',
        component: ClienteReservasPageComponent,
        title: 'FitFactory Cliente - Mis Reservas',
      },
      {
        path: 'clases',
        component: ClienteClasesPageComponent,
        title: 'FitFactory Cliente - Catálogo de Clases',
      },
      {
        path: 'proxima',
        component: ClienteProximaPageComponent,
        title: 'FitFactory Cliente - Próxima Reserva',
      },
    ],
  },

  // Fallback
  {
    path: '**',
    redirectTo: 'dashboard',
  },
];
