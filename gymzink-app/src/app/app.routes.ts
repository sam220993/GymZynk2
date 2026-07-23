import { Routes } from '@angular/router';
import { authGuard } from './auth.guard';
// 1. Importamos todos los componentes
import { Login } from './components/extras/login/login';
import { Registrase } from './components/extras/registrase/registrase';
import { Contrasena } from './components/extras/contrasena/contrasena';
import { Inicio } from './components/extras/inicio/inicio';
// Imports de Usuario
import { Ajustes } from './components/usuario/ajustes/ajustes';
import { Ayuda } from './components/usuario/ayuda/ayuda';
import { Horarios } from './components/usuario/horarios/horarios';
import { Index } from './components/usuario/index/index';
import { Membresia } from './components/usuario/membresia/membresia';
import { Membresiauser } from './components/usuario/membresiauser/membresiauser';
import { Rutinas } from './components/usuario/rutinas/rutinas';

// Imports de Admin
import { IndexAdmin } from './components/admin/index-admin/index-admin';
import { Iventario } from './components/admin/iventario/iventario';
import { Transacciones } from './components/admin/transacciones/transacciones';
import { Usuarios } from './components/admin/usuarios/usuarios';
import { Venta } from './components/admin/venta/venta';


export const routes: Routes = [
  // Redirección por defecto: Si entran a la raíz de la página, los manda al login
  { path: '', redirectTo: 'Inicio', pathMatch: 'full' },
  
  // Ruta del Login
  { path: 'Inicio', component: Inicio },
  { path: 'login', component: Login },
  { path: 'Registrarse', component: Registrase },
  { path: 'Contrasena', component: Contrasena },

  // Rutas del Usuario
  { path: 'usuario/ajustes', component: Ajustes, canActivate: [authGuard] },
  { path: 'usuario/ayuda', component: Ayuda, canActivate: [authGuard] },
  { path: 'usuario/horarios', component: Horarios, canActivate: [authGuard] },
  { path: 'usuario/index', component: Index, canActivate: [authGuard] },
  { path: 'usuario/rutinas', component: Rutinas, canActivate: [authGuard]},
  { path: 'usuario/membresia', component: Membresia, canActivate: [authGuard] },
  { path: 'usuario/membresiauser', component: Membresiauser, canActivate: [authGuard] },

  // Rutas del Administrador
  { path: 'admin/index-admin', component: IndexAdmin, canActivate: [authGuard] },
  { path: 'admin/transacciones', component: Transacciones, canActivate: [authGuard] },
  { path: 'admin/usuarios', component: Usuarios, canActivate: [authGuard] },
  { path: 'admin/venta', component: Venta, canActivate: [authGuard] },
  { path: 'admin/iventario', component: Iventario, canActivate: [authGuard] },
  
  // Ruta comodín (opcional pero recomendada): Si escriben una URL que no existe, los regresa al login
  { path: '**', redirectTo: 'login' }
];