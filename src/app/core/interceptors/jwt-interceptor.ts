import { HttpInterceptorFn } from '@angular/common/http';

export const jwtInterceptor: HttpInterceptorFn = (req, next) => {
  let token = null;

  // Verificamos que estamos en el navegador y no en el servidor (SSR)
  if (typeof window !== 'undefined' && typeof window.localStorage !== 'undefined') {
    token = localStorage.getItem('token');
  }

  if (token && req.url.includes('/api/v1')) {
    const requestClonado = req.clone({
      setHeaders: {
        Authorization: `Bearer ${token}`
      }
    });
    return next(requestClonado);
  }

  return next(req);
};