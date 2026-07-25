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
    // 1. Verificar que no estén vacíos
    if (!this.correo || !this.contrasena) {
      alert('Por favor, llena todos los campos.');
      return;
    }

    // 2. Filtro del Profesor: El correo DEBE tener un '@' y terminar en '.com'
    // Además, solo permite letras, números y puntos antes del @
    const regexCorreo = /^[a-zA-Z0-9._-]+@[a-zA-Z0-9.-]+\.com$/;
    if (!regexCorreo.test(this.correo)) {
      alert('Error: El correo debe ser válido, contener "@" y terminar en ".com".');
      return;
    }

    // 3. Filtro de Seguridad: Prohibir caracteres especiales peligrosos que rompen páginas
    // (Bloquea: < > ' " ; )
    const regexPeligrosos = /[<>'";]/;
    if (regexPeligrosos.test(this.correo) || regexPeligrosos.test(this.contrasena)) {
      alert('Error: No se permiten caracteres especiales por motivos de seguridad.');
      return;
    }

    const datosLogin = {
      correo: this.correo,
      contrasena: this.contrasena
    };

 // Petición al servidor
    this.http.post<any>('http://localhost:3000/api/login', datosLogin).subscribe({
      next: (respuesta) => {
        if (respuesta.exito) {
          
          // 1. Guardamos el objeto usuario en una variable
          const usuarioData = respuesta.usuario;
          
          // 2. ¡LE INYECTAMOS EL ROL ANTES DE GUARDARLO!
          usuarioData.rol = respuesta.rol;
          
          // 3. Ahora sí, lo guardamos en el localStorage completo
          localStorage.setItem('gymzink_user', JSON.stringify(usuarioData));
          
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