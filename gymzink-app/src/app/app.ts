import { Component, signal } from '@angular/core';
import { RouterOutlet, Router } from '@angular/router';

// 1. IMPORTA TUS NAVBARS AQUÍ (Con tus rutas originales correctas)
import { NavbarExtras } from './components/extras/navbar-extras/navbar-extras'; 
import { NavbarAdmin } from './components/admin/navbar-admin/navbar-admin';
import { Navbar } from './components/usuario/navbar/navbar'; 

@Component({
  selector: 'app-root',
  // 2. AGREGA TUS NAVBARS AL ARREGLO DE IMPORTS
  imports: [RouterOutlet, NavbarExtras, NavbarAdmin, Navbar],
  templateUrl: './app.html',
  styleUrl: './app.css'
})

export class App {
  protected readonly title = signal('gymzink-app');

  // Solo inyectamos el router para que el HTML pueda usarlo
  constructor(public router: Router) {}
}