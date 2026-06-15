import { Injectable, inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, of } from 'rxjs';
import { Periodo, PeriodoRequest } from '../../shared/models/periodo.model';

@Injectable({ providedIn: 'root' })
export class PeriodoService {
  private http = inject(HttpClient);
  private platformId = inject(PLATFORM_ID);
  private apiUrl = 'http://localhost:8080/api/v1/periodos';
  private storageKey = 'periodoActivo_SaaS';

  private getPeriodoGuardado(): Periodo | null {
    if (isPlatformBrowser(this.platformId)) {
      const guardado = localStorage.getItem(this.storageKey);
      if (guardado) {
        try {
          return JSON.parse(guardado);
        } catch (e) {
          console.error('Error al leer periodo', e);
        }
      }
    }
    return null;
  }

  private periodoActivoSubject = new BehaviorSubject<Periodo | null>(this.getPeriodoGuardado());
  
  periodoActivo$ = this.periodoActivoSubject.asObservable();
  get periodoActivo(): Periodo | null {
    return this.periodoActivoSubject.value;
  }

  seleccionarPeriodo(periodo: Periodo): void {
    this.periodoActivoSubject.next(periodo);
    if (isPlatformBrowser(this.platformId)) {
      localStorage.setItem(this.storageKey, JSON.stringify(periodo));
    }
  }

  limpiarPeriodo(): void {
    this.periodoActivoSubject.next(null);
    if (isPlatformBrowser(this.platformId)) {
      localStorage.removeItem(this.storageKey);
    }
  }

  listar(): Observable<Periodo[]> {
    if (!isPlatformBrowser(this.platformId)) return of([]);
    return this.http.get<Periodo[]>(this.apiUrl);
  }

  crear(request: PeriodoRequest): Observable<Periodo> {
    return this.http.post<Periodo>(this.apiUrl, request);
  }

  inicializarPeriodo(listaPeriodos: Periodo[]): void {
    if (!isPlatformBrowser(this.platformId) || listaPeriodos.length === 0) return;

    const guardado = localStorage.getItem(this.storageKey);
    if (guardado) {
      try {
        const periodoGuardado = JSON.parse(guardado);
        const existe = listaPeriodos.find(p => p.id === periodoGuardado.id);
        if (existe) {
          this.periodoActivoSubject.next(existe);
          return;
        }
      } catch (e) {
        console.error('Error leyendo periodo guardado', e);
      }
    }

    const periodosAbiertos = listaPeriodos.filter(p => p.estado === 'ABIERTO');
    if (periodosAbiertos.length > 0) {
      this.seleccionarPeriodo(periodosAbiertos[periodosAbiertos.length - 1]);
    } else {
      this.seleccionarPeriodo(listaPeriodos[listaPeriodos.length - 1]);
    }
  }
}