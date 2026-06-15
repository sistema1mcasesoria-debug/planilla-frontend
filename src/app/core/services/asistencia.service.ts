import { Injectable, inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Observable, of } from 'rxjs';
import { AsistenciaResumen, AsistenciaRequest } from '../../shared/models/asistencia.model';

@Injectable({ providedIn: 'root' })
export class AsistenciaService {
  private http = inject(HttpClient);
  private platformId = inject(PLATFORM_ID);
  private apiUrl = 'http://localhost:8080/api/v1/asistencias';

  listarPorPeriodo(periodoId: number): Observable<AsistenciaResumen[]> {
    if (!isPlatformBrowser(this.platformId)) return of([]);
    return this.http.get<AsistenciaResumen[]>(`${this.apiUrl}/periodo/${periodoId}`);
  }

  registrar(request: AsistenciaRequest): Observable<AsistenciaResumen> {
    return this.http.post<AsistenciaResumen>(this.apiUrl, request);
  }
}