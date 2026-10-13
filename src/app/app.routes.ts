import { Routes } from '@angular/router';
import { AdminLayoutComponent } from './layout/admin-layout/admin-layout.component';
import { DashboardPageComponent } from './pages/dashboard/dashboard.component';
import { SociosPageComponent } from './pages/socios/socios.component';
import { AsistenciasPageComponent } from './pages/asistencias/asistencias.component';
import { ClasesPageComponent } from './pages/clases/clases.component';
import { LoginPageComponent } from './pages/login/login.component';
import { adminGuard, publicGuard } from './core/guards/auth.guard';

export const routes: Routes = [
  // Ruta pública: Login
  {
    path: 'login',
    component: LoginPageComponent,
    canActivate: [publicGuard],
    title: 'FitFactory Admin - Iniciar Sesión',
  },

  // Rutas privadas protegidas por adminGuard (exige ROLE_ADMIN)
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

  // Fallback
  {
    path: '**',
    redirectTo: 'dashboard',
  },
];
