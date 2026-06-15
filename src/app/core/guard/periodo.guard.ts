import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { PeriodoService } from '../services/periodo.service';

export const periodoGuard: CanActivateFn = (route, state) => {
  const periodoService = inject(PeriodoService);
  const router = inject(Router);

  if (periodoService.periodoActivo) {
    return true;
  }
  
  router.navigate(['/dashboard']); 
  return false;
};