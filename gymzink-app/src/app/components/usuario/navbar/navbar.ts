import { Component } from '@angular/core';
import { Router, RouterLink, RouterModule } from '@angular/router';
import { HttpClient } from '@angular/common/http'; 
@Component({
  selector: 'app-navbar',
  imports: [RouterModule],
  templateUrl: './navbar.html',
  styleUrl: './navbar.css',
})
export class Navbar {

  // 2. Inyectamos el router en el constructor
  constructor(private router: Router, private http: HttpClient) {}
  cerrarSesion() {
  const data = localStorage.getItem('gymzink_user');
  if (data) {
    const usuario = JSON.parse(data);
    // Notificamos al servidor que se pone inactivo
    this.http.put('http://localhost:3000/api/usuario/cerrar-sesion', { id_socio: usuario.id_socio })
      .subscribe({
        next: () => {
          localStorage.removeItem('gymzink_user');
          this.router.navigate(['/login']);
        },
        error: () => {
          // Si falla la red, de todos modos lo sacamos por seguridad
          localStorage.removeItem('gymzink_user');
          this.router.navigate(['/login']);
        }
      });
  } else {
    this.router.navigate(['/login']);
  }
}
}