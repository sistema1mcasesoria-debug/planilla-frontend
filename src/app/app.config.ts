import { ApplicationConfig, provideZoneChangeDetection } from '@angular/core';
import { provideRouter } from '@angular/router';
import { routes } from './app.routes';
import { provideClientHydration, withEventReplay } from '@angular/platform-browser';
import { jwtInterceptor } from './core/interceptors/jwt-interceptor';
import { provideHttpClient, withInterceptors, withFetch } from '@angular/common/http'; // <-- 1. Importar withFetch

export const appConfig: ApplicationConfig = {
  providers: [
    provideRouter(routes), 
    provideClientHydration(withEventReplay()),
    // 2. Agregar withFetch() dentro del provideHttpClient
    provideHttpClient(
      withInterceptors([jwtInterceptor]),
      withFetch() 
    ) 
  ]
};