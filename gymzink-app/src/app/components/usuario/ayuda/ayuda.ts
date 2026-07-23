import { Component } from '@angular/core';
import { RouterLink, Router, RouterModule } from "@angular/router";
import { HttpClient } from '@angular/common/http';
import { FormsModule } from '@angular/forms';
@Component({
  selector: 'app-ayuda',
  imports: [RouterModule],
  templateUrl: './ayuda.html',
  styleUrl: './ayuda.css',
})
export class Ayuda {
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
