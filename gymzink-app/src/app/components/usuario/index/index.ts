import { Component, OnInit } from '@angular/core';
import { Router, RouterModule } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-index',
  imports: [RouterModule, CommonModule],
  templateUrl: './index.html',
  styleUrl: './index.css',
})
export class Index implements OnInit {
  datosUsuario: any = {
    racha: 1,
    recuperaciones_disponibles: 3,
    genero_mascota: 'Monito'
  };

  mostrarModalApariencia: boolean = false;
  mostrarModalRachaPerdida: boolean = false;
  rachaPerdidaActiva: boolean = false;

  constructor(private router: Router, private http: HttpClient) {}

  ngOnInit() {
    const data = localStorage.getItem('gymzink_user');
    if (data) {
      const usuarioLocal = JSON.parse(data);
      
      // Al cargar la página, evaluamos la racha y actualizamos a ACTIVO en el servidor de Node.js
      this.http.post('http://localhost:3000/api/usuario/verificar-racha', {
        id_socio: usuarioLocal.id_socio
      }).subscribe({
        next: (res: any) => {
          if (res.exito) {
            this.datosUsuario = res.usuario;
            localStorage.setItem('gymzink_user', JSON.stringify(res.usuario));

            // Si el servidor detecta que pasaron 2+ días sin entrar
            if (res.rachaPerdida) {
              this.rachaPerdidaActiva = true;
              this.mostrarModalRachaPerdida = true; // Abre el modal de advertencia
            }
          }
        },
        error: (err) => console.error('Error al verificar racha:', err)
      });
    }
  }

  // FUNCIÓN DE CIERRE DE SESIÓN: Actualiza estatus a INACTIVO en la BD
  cerrarSesion() {
    const data = localStorage.getItem('gymzink_user');
    if (data) {
      const usuario = JSON.parse(data);
      
      this.http.put('http://localhost:3000/api/usuario/cerrar-sesion', { id_socio: usuario.id_socio })
        .subscribe({
          next: () => {
            localStorage.removeItem('gymzink_user');
            this.router.navigate(['/login']);
          },
          error: () => {
            // Si ocurre algún fallo de red, sacamos al usuario de todos modos por seguridad
            localStorage.removeItem('gymzink_user');
            this.router.navigate(['/login']);
          }
        });
    } else {
      this.router.navigate(['/login']);
    }
  }

  // Controles del Modal de Apariencia
  abrirModalApariencia() {
    this.mostrarModalApariencia = true;
  }

  cerrarModalApariencia() {
    this.mostrarModalApariencia = false;
  }

  seleccionarGenero(genero: string) {
    this.datosUsuario.genero_mascota = genero;
  }

  guardarApariencia() {
    localStorage.setItem('gymzink_user', JSON.stringify(this.datosUsuario));
    this.mostrarModalApariencia = false;
    alert('¡Apariencia actualizada con éxito!');
  }

  // Controles para el Modal de Racha Perdida
  usarRecuperacion() {
    this.http.put('http://localhost:3000/api/usuario/usar-recuperacion', {
      id_socio: this.datosUsuario.id_socio,
      racha_anterior: this.datosUsuario.racha // Restaura el número que llevaba
    }).subscribe({
      next: (res: any) => {
        if (res.exito) {
          alert('¡Racha recuperada con éxito usando un plátano 🍌!');
          this.datosUsuario = res.socio;
          localStorage.setItem('gymzink_user', JSON.stringify(res.socio));
          this.rachaPerdidaActiva = false;
          this.mostrarModalRachaPerdida = false;
        }
      },
      error: () => {
        alert('No te quedan recuperaciones disponibles este mes.');
        this.aceptarPerdidaRacha();
      }
    });
  }

  aceptarPerdidaRacha() {
    this.http.put('http://localhost:3000/api/usuario/perder-racha', {
      id_socio: this.datosUsuario.id_socio
    }).subscribe({
      next: (res: any) => {
        if (res.exito) {
          this.datosUsuario = res.socio;
          localStorage.setItem('gymzink_user', JSON.stringify(res.socio));
          this.rachaPerdidaActiva = true; // Se queda en 1 y en tono gris
          this.mostrarModalRachaPerdida = false;
        }
      }
    });
  }
}