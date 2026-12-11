import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';

export const authGuard: CanActivateFn = () => {
  const router = inject(Router);

  try {
    const dadosUsuario = sessionStorage.getItem('usuario');

    if (!dadosUsuario) {
      return router.createUrlTree(['/autenticar-usuario']);
    }

    const usuario = JSON.parse(dadosUsuario);
    const accessToken = usuario?.accessToken;

    if (typeof accessToken !== 'string' || accessToken.trim() === '') {
      return router.createUrlTree(['/autenticar-usuario']);
    }

    const partesToken = accessToken.split('.');

    if (partesToken.length !== 3) {
      return router.createUrlTree(['/autenticar-usuario']);
    }

    const payloadCodificado = partesToken[1].replace(/-/g, '+').replace(/_/g, '/');
    const payloadComPadding = payloadCodificado.padEnd(
      payloadCodificado.length + ((4 - payloadCodificado.length % 4) % 4),
      '='
    );
    const payload = JSON.parse(atob(payloadComPadding));
    const exp = payload?.exp;

    if (typeof exp !== 'number' || exp * 1000 <= Date.now()) {
      return router.createUrlTree(['/autenticar-usuario']);
    }

    return true;
  } catch {
    return router.createUrlTree(['/autenticar-usuario']);
  }
};