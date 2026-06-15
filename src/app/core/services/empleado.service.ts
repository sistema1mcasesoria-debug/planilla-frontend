import { Injectable, inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Observable, of } from 'rxjs';
import { EmpleadoResumen, EmpleadoRequest, EmpleadoDetalle } from '../../shared/models/empleado.model';

@Injectable({
  providedIn: 'root'
})
export class EmpleadoService {
  private http = inject(HttpClient);
  private platformId = inject(PLATFORM_ID);
  private apiUrl = 'http://localhost:8080/api/v1/empleados'; 
  
  listarEmpleados(): Observable<EmpleadoResumen[]> {
    if (!isPlatformBrowser(this.platformId)) {
      return of([]);
    }
    return this.http.get<EmpleadoResumen[]>(this.apiUrl);
  }
  
  obtenerEmpleado(id: number): Observable<EmpleadoDetalle> {
    return this.http.get<EmpleadoDetalle>(`${this.apiUrl}/${id}`);
  }

  crearEmpleado(empleado: EmpleadoRequest): Observable<EmpleadoResumen> {
    return this.http.post<EmpleadoResumen>(this.apiUrl, empleado);
  }

  actualizarEmpleado(id: number, empleado: EmpleadoRequest): Observable<EmpleadoResumen> {
    return this.http.put<EmpleadoResumen>(`${this.apiUrl}/${id}`, empleado);
  }
}