import { Routes } from '@angular/router';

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
  { path: 'usuario/ajustes', component: Ajustes },
  { path: 'usuario/ayuda', component: Ayuda },
  { path: 'usuario/horarios', component: Horarios },
  { path: 'usuario/index', component: Index },
{ path: 'usuario/rutinas', component: Rutinas},
  { path: 'usuario/membresia', component: Membresia },
  { path: 'usuario/membresiauser', component: Membresiauser },

  // Rutas del Administrador
  { path: 'admin/index-admin', component: IndexAdmin },
  { path: 'admin/transacciones', component: Transacciones },
  { path: 'admin/usuarios', component: Usuarios },
  { path: 'admin/venta', component: Venta },
  { path: 'admin/iventario', component: Iventario },
  
  // Ruta comodín (opcional pero recomendada): Si escriben una URL que no existe, los regresa al login
  { path: '**', redirectTo: 'login' }
];