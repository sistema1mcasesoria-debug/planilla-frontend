import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { MaestroItem, AreaRequest, CargoRequest } from '../../shared/models/maestros.model';

@Injectable({
  providedIn: 'root'
})
export class MaestrosService {
  private http = inject(HttpClient);
  private apiUrl = 'http://localhost:8080/api/v1/maestros';

  listarAreas(): Observable<MaestroItem[]> {
    return this.http.get<MaestroItem[]>(`${this.apiUrl}/areas`);
  }

  crearArea(request: AreaRequest): Observable<MaestroItem> {
    return this.http.post<MaestroItem>(`${this.apiUrl}/areas`, request);
  }

  listarCargos(): Observable<MaestroItem[]> {
    return this.http.get<MaestroItem[]>(`${this.apiUrl}/cargos`);
  }

  crearCargo(request: CargoRequest): Observable<MaestroItem> {
    return this.http.post<MaestroItem>(`${this.apiUrl}/cargos`, request);
  }
  
  listarPensiones(): Observable<MaestroItem[]> {
    return this.http.get<MaestroItem[]>(`${this.apiUrl}/pensiones`);
  }
}