import { Component } from '@angular/core';
import { Router, RouterModule } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { FormsModule } from '@angular/forms'; // <-- Herramienta para atrapar los textos

@Component({
  selector: 'app-login',
  imports: [FormsModule, RouterModule], // Autorizamos el uso de formularios y rutas
  templateUrl: './login.html'
})
export class Login {
  // 1. Creamos las variables vacías que atraparán los datos
  correo: string = '';
  contrasena: string = '';

  // 2. Inyectamos las herramientas de navegación y conexión
  constructor(private router: Router, private http: HttpClient) {}

  // 3. Función que se ejecuta al darle clic al botón
  iniciarSesion() {
    if (!this.correo || !this.contrasena) {
      alert('Por favor, llena todos los campos.');
      return;
    }

    const datosLogin = {
      correo: this.correo,
      contrasena: this.contrasena
    };

    // 4. Enviamos los datos a tu servidor de Node.js
    this.http.post<any>('http://localhost:3000/api/login', datosLogin).subscribe({
      next: (respuesta) => {
        if (respuesta.exito) {
          localStorage.setItem('gymzink_user', JSON.stringify(respuesta.usuario));
          
          if (respuesta.rol === 'admin') {
            this.router.navigate(['/admin/index-admin']);
          } else {
            this.router.navigate(['/usuario/index']);
          }
        }
      },
      error: (err) => {
        alert('Correo o contraseña incorrectos.');
        console.error(err);
      }
    });
  }
}