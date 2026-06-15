import { Routes } from '@angular/router';
import { Layout } from './shared/components/layout/layout';
import { Home } from './features/dashboard/home/home';
import { Login } from './features/auth/login/login';
import { Empleados } from './features/empleados/empleados/empleados';
import { Configuracion } from './features/configuracion/configuracion';
import { periodoGuard } from './core/guard/periodo.guard';

export const routes: Routes = [
  { 
    path: 'login', 
    component: Login
  },

  {
    path: '',
    component: Layout,
    children: [
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
      { path: 'dashboard', component: Home },
      { path: 'empleados', component: Empleados },
      { path: 'configuracion', component: Configuracion },
      {
        path: 'asistencias',
        loadComponent: () => import('./features/asistencias/asistencias').then(m => m.Asistencias),
        canActivate: [periodoGuard] // ✨ BLOQUEA EL ACCESO SI NO HAY PERIODO
      },
      {
        path: 'planillas',
        loadComponent: () => import('./features/planillas/planillas/planillas').then(m => m.Planillas),
        canActivate: [periodoGuard] // ✨ BLOQUEA EL ACCESO SI NO HAY PERIODO
      }
      
    ]
  },
  
  { path: '**', redirectTo: 'login' }
];