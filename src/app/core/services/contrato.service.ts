import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class ContratoService {
  private http = inject(HttpClient);
  private apiUrl = 'http://localhost:8080/api/v1/contratos';

  registrarContrato(contrato: any): Observable<any> {
    return this.http.post(this.apiUrl, contrato);
  }
  
  actualizarContrato(id: number, contrato: any): Observable<any> {
    return this.http.put(`${this.apiUrl}/${id}`, contrato);
  }

  obtenerContratoVigente(empleadoId: number): Observable<any> {
    return this.http.get(`${this.apiUrl}/empleado/${empleadoId}/vigente`);
  }
}