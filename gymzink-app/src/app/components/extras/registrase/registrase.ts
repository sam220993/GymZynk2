import { Component } from '@angular/core';
import { Router, RouterModule } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common'; // Vital para usar @if en el HTML

@Component({
  selector: 'app-registrase',
  imports: [FormsModule, RouterModule, CommonModule],
  templateUrl: './registrase.html',
  styleUrl: './registrase.css'
})
export class Registrase {
  nombre: string = '';
  apellido: string = '';
  correo: string = '';
  telefono: string = '';
  contrasena: string = '';
  aceptaTerminos: boolean = false;

  // Variables para los mensajes de error dinámicos debajo de cada campo
  errorNombre: string = '';
  errorApellido: string = '';
  errorCorreo: string = '';
  errorTelefono: string = '';
  errorContrasena: string = '';

  constructor(private router: Router, private http: HttpClient) {}

  // 1. Validaciones en tiempo real mientras el usuario escribe
  validarNombre() {
    const regexPeligrosos = /[<>'";]/;
    if (regexPeligrosos.test(this.nombre)) {
      this.errorNombre = 'No se permiten caracteres especiales (<, >, \', ", ;).';
    } else {
      this.errorNombre = '';
    }
  }

  validarApellido() {
    const regexPeligrosos = /[<>'";]/;
    if (regexPeligrosos.test(this.apellido)) {
      this.errorApellido = 'No se permiten caracteres especiales (<, >, \', ", ;).';
    } else {
      this.errorApellido = '';
    }
  }

  validarCorreo() {
    const regexCorreo = /^[a-zA-Z0-9._-]+@[a-zA-Z0-9.-]+\.com$/;
    if (this.correo.length > 0 && !regexCorreo.test(this.correo)) {
      this.errorCorreo = 'El correo debe ser válido, contener "@" y terminar en ".com".';
    } else {
      this.errorCorreo = '';
    }
  }

  validarTelefono() {
    // Si escribe algo que no sea número o pasa de 10 dígitos
    if (this.telefono.length > 0 && this.telefono.length < 10) {
      this.errorTelefono = 'El teléfono debe tener exactamente 10 dígitos.';
    } else {
      this.errorTelefono = '';
    }
  }

  soloNumeros(event: KeyboardEvent) {
    const charCode = event.key;
    if (charCode < '0' || charCode > '9') {
      event.preventDefault();
      this.errorTelefono = 'Solo se permiten números.';
    } else {
      this.errorTelefono = '';
    }
  }

  validarContrasena() {
    const regexPeligrosos = /[<>'";]/;
    if (regexPeligrosos.test(this.contrasena)) {
      this.errorContrasena = 'No se permiten caracteres especiales (<, >, \', ", ;).';
    } else if (this.contrasena.length > 0 && (this.contrasena.length < 8 || this.contrasena.length > 15)) {
      this.errorContrasena = 'La contraseña necesita mínimo 8 y máximo 15 caracteres.';
    } else {
      this.errorContrasena = '';
    }
  }

  // 2. Función principal de envío
  crearCuenta() {
    if (!this.nombre || !this.apellido || !this.correo || !this.telefono || !this.contrasena) {
      alert('Por favor, llena todos los campos obligatorios.');
      return;
    }
    if (!this.aceptaTerminos) {
      alert('Debes aceptar los términos y condiciones para continuar.');
      return;
    }

    // Validación final por si quedó algún error pendiente
    if (this.errorNombre || this.errorApellido || this.errorCorreo || this.errorTelefono || this.errorContrasena) {
      alert('Por favor corrige los errores marcados en rojo antes de continuar.');
      return;
    }

    // Filtros de seguridad del profesor aplicados al vuelo
    const regexCorreo = /^[a-zA-Z0-9._-]+@[a-zA-Z0-9.-]+\.com$/;
    if (!regexCorreo.test(this.correo)) {
      alert('Error: El correo debe ser válido, contener "@" y terminar en ".com".');
      return;
    }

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

    // Petición al servidor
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