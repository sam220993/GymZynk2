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

  // 3. Variable para controlar si mostramos la vista de jefe o cliente
  esAdmin: boolean = false; 

  // 4. Inyectamos el Router y verificamos los cambios de página
  constructor(public router: Router) {
    // Este bloque de código se ejecuta cada vez que el usuario cambia de página
    this.router.events.subscribe(() => {
      this.verificarSesion();
    });
  }

  // 5. Función que revisa la memoria del navegador para saber quién entró
  verificarSesion() {
    const usuarioGuardado = localStorage.getItem('gymzink_user');
    
    if (usuarioGuardado) {
      const datos = JSON.parse(usuarioGuardado);
      // Si el rol guardado en el login es admin, activamos la vista de administrador
      this.esAdmin = datos.rol === 'admin';
    } else {
      this.esAdmin = false;
    }
  }
}