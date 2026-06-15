import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class PlanillaService {
  private http = inject(HttpClient);
  private apiUrl = 'http://localhost:8080/api/v1/planillas';

  // Ojo: process devuelve un String, por lo que cambiamos el responseType
  procesar(periodoId: number): Observable<string> {
    return this.http.post(`${this.apiUrl}/procesar/${periodoId}`, {}, { responseType: 'text' });
  }

  listarPorPeriodo(periodoId: number): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/periodo/${periodoId}`);
  }

  verBoleta(cabeceraId: number): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/boleta/${cabeceraId}`);
  }

  cerrarPeriodo(periodoId: number): Observable<string> {
    return this.http.post(`${this.apiUrl}/cerrar/${periodoId}`, {}, { responseType: 'text' });
  }
}