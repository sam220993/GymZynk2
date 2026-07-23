import { inject } from '@angular/core';
import { Router, CanActivateFn } from '@angular/router';

export const authGuard: CanActivateFn = (route, state) => {
  const router = inject(Router);

  if (typeof window !== 'undefined' && window.localStorage) {
    const usuarioGuardado = localStorage.getItem('gymzink_user');

    if (usuarioGuardado) {
      const usuario = JSON.parse(usuarioGuardado);
      
      if (usuario.rol === 'admin') {
        console.log('🛡️ Guardián: (Admin) detectado.');
        return true; 
      }
      
      let necesitaComprar = false;

      if (!usuario.fecha_vencimiento) {
        console.warn('🛡️ Guardián: Usuario nuevo, redirigiendo a contratar.');
        necesitaComprar = true;
      } else {
        const fechaVencimiento = new Date(usuario.fecha_vencimiento);
        if (new Date() > fechaVencimiento) {
          console.warn('🛡️ Guardián: Membresía caducada.');
          necesitaComprar = true;
        }
      }

      if (necesitaComprar && state.url !== '/usuario/membresia') {
        router.navigate(['/usuario/membresia']);
        return false;
      }
      
      return true;
    }
  }

  console.warn('🛡️ Falla de intrusión: Redirigiendo al login...');
  router.navigate(['/login']);
  return false;
};