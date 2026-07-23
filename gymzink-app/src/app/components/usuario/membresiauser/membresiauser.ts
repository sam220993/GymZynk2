import { Component, OnInit } from '@angular/core';
import { Router, RouterModule } from "@angular/router";
import { HttpClient } from '@angular/common/http'; 
import { CommonModule } from '@angular/common'; // <-- ¡La ruta correcta de Angular!

@Component({
  selector: 'app-membresiauser',
  imports: [ RouterModule, CommonModule ],
  templateUrl: './membresiauser.html',
  styleUrl: './membresiauser.css',
})
export class Membresiauser implements OnInit {
  mostrarModalCancelacion: boolean = false;
  datosUsuario: any = {}; 
  
  constructor(private router: Router, private http: HttpClient) {}

  ngOnInit() {
    const data = localStorage.getItem('gymzink_user');
    if (data) {
      this.datosUsuario = JSON.parse(data);
    }
  }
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

  abrirModal() { 
    this.mostrarModalCancelacion = true; 
  }

  cerrarModal() { 
    this.mostrarModalCancelacion = false; 
  }

  confirmarCancelacion() {
    this.http.put('http://localhost:3000/api/membresia/cancelar', { id_socio: this.datosUsuario.id_socio })
      .subscribe({
        next: (res: any) => {
          if (res.exito) {
            // 1. Cerramos el modal inmediatamente
            this.mostrarModalCancelacion = false;
            
            // 2. Actualizamos la memoria y el estado en pantalla sin alertas estorbosas
            this.datosUsuario.renovacion_automatica = false;
            localStorage.setItem('gymzink_user', JSON.stringify(this.datosUsuario));
          }
        },
        error: (err: any) => {
          console.error('Error al cancelar:', err);
          this.mostrarModalCancelacion = false; 
        }
      });
  }
}