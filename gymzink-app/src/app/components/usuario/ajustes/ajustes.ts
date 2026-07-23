import { Component, OnInit } from '@angular/core';
import { Router, RouterModule } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-ajustes',
  imports: [RouterModule, CommonModule, FormsModule],
  templateUrl: './ajustes.html',
  styleUrl: './ajustes.css',
})
export class Ajustes implements OnInit {
  datosUsuario: any = {
    nombre: '',
    ap_p: '',
    correo: '',
    telefono: '',
  };

  contraActualInput: string = '';
  mostrarModalNuevaContra: boolean = false;
  nuevaContra: string = '';
  confirmarContra: string = '';

  // Variables para mostrar errores en texto rojo sin usar modales de aviso molestos
  errorVerificacion: string = '';
  errorNuevaContra: string = '';

  tipoInputActual: string = 'password';
  textoBtnVer: string = '👁️';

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
      this.http.put('http://localhost:3000/api/usuario/cerrar-sesion', { id_socio: usuario.id_socio })
        .subscribe({
          next: () => {
            localStorage.removeItem('gymzink_user');
            this.router.navigate(['/login']);
          },
          error: () => {
            localStorage.removeItem('gymzink_user');
            this.router.navigate(['/login']);
          }
        });
    } else {
      this.router.navigate(['/login']);
    }
  }

  validarCaracteresSeguros(event: KeyboardEvent) {
    const charCode = event.key;
    const prohibidos = ['<', '>', '[', ']', '{', '}', '`'];
    if (prohibidos.includes(charCode)) {
      event.preventDefault();
    }
  }

  toggleVerPassword() {
    if (this.tipoInputActual === 'password') {
      this.tipoInputActual = 'text';
      this.textoBtnVer = '🙈';
    } else {
      this.tipoInputActual = 'password';
      this.textoBtnVer = '👁️';
    }
  }

  verificarYAbirModal() {
    this.errorVerificacion = ''; // Limpiamos errores previos
    const passwordAValidar = this.contraActualInput ? this.contraActualInput.trim() : '';
    
    if (!passwordAValidar) {
      this.errorVerificacion = 'Por favor ingresa tu contraseña actual.';
      return;
    }

    this.http.post('http://localhost:3000/api/usuario/verificar-contra', {
      id_socio: this.datosUsuario.id_socio,
      contrasena_actual: passwordAValidar
    }).subscribe({
      next: (res: any) => {
        if (res && res.exito) {
          this.contraActualInput = ''; 
          this.errorVerificacion = '';
          this.mostrarModalNuevaContra = true; // Abre al primer clic limpio
        } else {
          this.errorVerificacion = 'La contraseña actual es incorrecta.';
        }
      },
      error: () => {
        this.errorVerificacion = 'La contraseña actual que ingresaste es incorrecta.';
      }
    });
  }

  cambiarContrasenaDefinitiva() {
    this.errorNuevaContra = ''; // Limpiamos errores previos

    // Validaciones estrictas de longitud (8 a 15 caracteres)
    if (!this.nuevaContra || this.nuevaContra.length < 8 || this.nuevaContra.length > 15) {
      this.errorNuevaContra = 'La nueva contraseña debe tener entre 8 y 15 caracteres.';
      return;
    }

    // Validación de coincidencia
    if (this.nuevaContra !== this.confirmarContra) {
      this.errorNuevaContra = 'Las contraseñas nuevas no coinciden.';
      return;
    }

    // Validación de seguridad contra caracteres prohibidos
    const prohibidos = ['<', '>', '[', ']', '{', '}', '`'];
    for (let char of prohibidos) {
      if (this.nuevaContra.includes(char)) {
        this.errorNuevaContra = 'La contraseña no puede contener símbolos como { } o corchetes.';
        return;
      }
    }

    // Si pasa todas las validaciones, actualizamos en el servidor
    this.http.put('http://localhost:3000/api/usuario/actualizar', {
      id_socio: this.datosUsuario.id_socio,
      nombre: this.datosUsuario.nombre,
      ap_p: this.datosUsuario.ap_p,
      telefono: this.datosUsuario.telefono,
      nueva_contrasena: this.nuevaContra
    }).subscribe({
      next: (res: any) => {
        if (res && res.exito) {
          this.mostrarModalNuevaContra = false; 
          this.nuevaContra = '';
          this.confirmarContra = '';
          this.errorNuevaContra = '';
          
          localStorage.setItem('gymzink_user', JSON.stringify(res.socio));
          this.datosUsuario = res.socio;

          // Feedback visual rápido y limpio en consola o recarga
          alert('¡Contraseña modificada correctamente!'); // Opcional, o puedes dejarlo sin alert si prefieres
        }
      },
      error: () => {
        this.errorNuevaContra = 'Error al cambiar la contraseña en el servidor.';
      }
    });
  }

  cerrarModal() {
    this.mostrarModalNuevaContra = false;
    this.nuevaContra = '';
    this.confirmarContra = '';
    this.errorNuevaContra = '';
  }

  guardarCambiosGenerales() {
    this.http.put('http://localhost:3000/api/usuario/actualizar', {
      id_socio: this.datosUsuario.id_socio,
      nombre: this.datosUsuario.nombre,
      ap_p: this.datosUsuario.ap_p,
      telefono: this.datosUsuario.telefono
    }).subscribe({
      next: (res: any) => {
        if (res.exito) {
          alert('¡Datos actualizados con éxito!');
          localStorage.setItem('gymzink_user', JSON.stringify(res.socio));
        }
      },
      error: () => alert('Error al actualizar los datos.')
    });
  }
}