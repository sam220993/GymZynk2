import { Component } from '@angular/core';
import { Router, RouterModule } from "@angular/router";
import { HttpClient } from '@angular/common/http'; 

@Component({
  selector: 'app-membresia',
  imports: [ RouterModule ],
  templateUrl: './membresia.html',
  styleUrl: './membresia.css',
})
export class Membresia {
  constructor(private router: Router, private http: HttpClient) {}

  contratarMembresia(idMembresia: number) {
    const data = localStorage.getItem('gymzink_user');
    if (data) {
      const usuario = JSON.parse(data);
      this.http.put('http://localhost:3000/api/membresia/contratar', { 
        id_socio: usuario.id_socio, 
        id_membresia: idMembresia 
      }).subscribe({
        next: (res: any) => {
          if (res.exito) {
            alert('¡Membresía activada exitosamente!');
            const userActualizado = { ...usuario, ...res.socio };
            localStorage.setItem('gymzink_user', JSON.stringify(userActualizado));
            // Después de comprar, lo mandamos al inicio
            this.router.navigate(['/usuario/index']);
          }
        },
        error: (err: any) => console.error(err)
      });
    }
  }
}