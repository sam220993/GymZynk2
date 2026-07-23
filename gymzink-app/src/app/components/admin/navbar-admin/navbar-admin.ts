import { Component } from '@angular/core';
import { RouterLink, RouterModule } from "@angular/router";
import { Router } from '@angular/router';

@Component({
  selector: 'app-navbar-admin',
  imports: [RouterModule],
  templateUrl: './navbar-admin.html',
  styleUrl: './navbar-admin.css',
})
export class NavbarAdmin {
  constructor(private router: Router) {}
  cerrarSesion() {
    // A) Destruimos la "pulsera" de la memoria del navegador
    localStorage.removeItem('gymzink_user'); 
    
    // B) Lo pateamos de regreso al login
    this.router.navigate(['/login']); 
  }
}
