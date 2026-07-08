import { Component } from '@angular/core';
import { Router, RouterModule } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-registrase', // Ojo: asegúrate de que coincida con el nombre que le dio Angular
  imports: [FormsModule, RouterModule],
  templateUrl: './registrase.html'
})
export class Registrase {
  // 1. Variables para atrapar todo el formulario
  nombre: string = '';
  apellido: string = '';
  correo: string = '';
  telefono: string = '';
  contrasena: string = '';
  aceptaTerminos: boolean = false;

  constructor(private router: Router, private http: HttpClient) {}

 crearCuenta() {
    if (!this.nombre || !this.apellido || !this.correo || !this.contrasena) {
      alert('Por favor, llena todos los campos obligatorios.');
      return;
    }
    if (!this.aceptaTerminos) {
      alert('Debes aceptar los términos y condiciones para continuar.');
      return;
    }

    // 1. Filtro del Profesor para el correo
    const regexCorreo = /^[a-zA-Z0-9._-]+@[a-zA-Z0-9.-]+\.com$/;
    if (!regexCorreo.test(this.correo)) {
      alert('Error: El correo debe ser válido, contener "@" y terminar en ".com".');
      return;
    }

    // 2. Filtro de Seguridad contra caracteres especiales para todos los campos de texto
    const regexPeligrosos = /[<>'";]/;
    if (
      regexPeligrosos.test(this.nombre) || 
      regexPeligrosos.test(this.apellido) || 
      regexPeligrosos.test(this.contrasena)
    ) {
      alert('Error: No se permiten caracteres especiales (<, >, \', ", ;) en los campos.');
      return;
    }

    const nuevoSocio = {
      nombre: this.nombre,
      ap_p: this.apellido, 
      correo: this.correo,
      telefono: this.telefono,
      contrasena: this.contrasena
    };

    // Petición al servidor (Se queda exactamente igual)
    this.http.post<any>('http://localhost:3000/api/registro', nuevoSocio).subscribe({
      next: (respuesta) => {
        alert('¡Cuenta creada con éxito! Ahora puedes iniciar sesión.');
        this.router.navigate(['/login']);
      },
      error: (err) => {
        alert('Hubo un error al crear la cuenta. Tal vez el correo ya existe.');
        console.error(err);
      }
    });
  }
}