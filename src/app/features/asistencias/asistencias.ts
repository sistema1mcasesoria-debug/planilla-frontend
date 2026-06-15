import { Component, inject, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
// ✨ IMPORTACIONES CLAVE DE RXJS
import { combineLatest, switchMap, of, catchError, tap } from 'rxjs'; 

import { AsistenciaService } from '../../core/services/asistencia.service';
import { EmpleadoService } from '../../core/services/empleado.service';
import { PeriodoService } from '../../core/services/periodo.service';
import { Periodo } from '../../shared/models/periodo.model';
import { AsistenciaResumen } from '../../shared/models/asistencia.model';
import { EmpleadoResumen } from '../../shared/models/empleado.model';

interface FilaTabla {
  empleado: EmpleadoResumen;
  asistencia: AsistenciaResumen | null;
  estado: 'REGISTRADO' | 'PENDIENTE';
}

@Component({
  selector: 'app-asistencias',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './asistencias.html',
})
export class Asistencias implements OnInit {
  private asistenciaService = inject(AsistenciaService);
  private empleadoService = inject(EmpleadoService);
  private periodoService = inject(PeriodoService);
  private cdr = inject(ChangeDetectorRef);

  periodoActivo: Periodo | null = null;
  todosEmpleados: EmpleadoResumen[] = [];
  asistencias: AsistenciaResumen[] = [];
  
  filasTabla: FilaTabla[] = [];

  empleadoSeleccionado: EmpleadoResumen | null = null;
  asistenciaSeleccionada: AsistenciaResumen | null = null;
  
  // 🔥 Solo necesitamos un cargando
  cargando = true; 
  guardando = false;
  errorMsg = '';

  form = this.formVacio();

  ngOnInit(): void {
    // combineLatest espera a que TANTO los empleados como el periodo emitan un valor.
    combineLatest([
      this.empleadoService.listarEmpleados().pipe(
        catchError(err => {
          console.error('Error cargando empleados', err);
          return of([]); // Si falla, devuelve vacío para no colapsar la vista
        })
      ),
      this.periodoService.periodoActivo$
    ]).pipe(
      // tap nos permite hacer acciones intermedias cada vez que los datos cambian
      tap(([empleados, periodo]) => {
        this.todosEmpleados = empleados;
        this.periodoActivo = periodo;
        this.cerrarPanel();
        
        if (periodo) {
          this.cargando = true; // Si hay periodo, encendemos spinner
          this.cdr.detectChanges();
        } else {
          this.cargando = false; 
          this.construirTabla(); // Construye tabla vacía si no hay periodo
        }
      }),
      // switchMap cancela peticiones previas y busca las asistencias
      switchMap(([empleados, periodo]) => {
        if (!periodo) return of([]); // Si no hay periodo, retorna lista vacía
        
        return this.asistenciaService.listarPorPeriodo(periodo.id).pipe(
          catchError(err => {
            console.error('Error cargando asistencias', err);
            return of([]);
          })
        );
      })
    ).subscribe((listaAsistencias) => {
       // Este bloque SOLO se ejecuta cuando el backend ya respondió con las asistencias.
       // En este punto, estamos 100% seguros de tener empleados y asistencias.
       this.asistencias = listaAsistencias;
       this.cargando = false;
       this.construirTabla(); 
    });
  }

  // ✨ Restauramos construirTabla a su versión más limpia y directa
  construirTabla(): void {
    if (!this.todosEmpleados || this.todosEmpleados.length === 0) {
      this.filasTabla = [];
      this.cdr.detectChanges();
      return;
    }

    const limpiarTexto = (texto: any) => {
      if (!texto) return '';
      return String(texto)
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .trim()
        .toLowerCase();
    };

    this.filasTabla = this.todosEmpleados.map(emp => {
      const asis = this.asistencias.find(a => {
        const nombreA = limpiarTexto(a.nombreEmpleado);
        const nombreE = limpiarTexto(emp.nombreCompleto);
        return nombreE.includes(nombreA) || nombreA.includes(nombreE);
      });

      return {
        empleado: emp,
        asistencia: asis || null,
        estado: asis ? 'REGISTRADO' : 'PENDIENTE'
      };
    });

    this.cdr.detectChanges(); // Forzamos el render final
  }
  
  seleccionarFila(fila: FilaTabla): void {
    this.empleadoSeleccionado = fila.empleado;
    this.asistenciaSeleccionada = fila.asistencia;
    this.errorMsg = '';

    if (fila.asistencia) {
      this.form = {
        diasLaborados: fila.asistencia.diasLaborados,
        diasFalta: fila.asistencia.diasFalta,
        horasExtras25: fila.asistencia.horasExtras25,
        minutosTardanza: fila.asistencia.minutosTardanza,
      };
    } else {
      this.form = this.formVacio();
    }
  }

  guardar(): void {
    if (!this.periodoActivo || !this.empleadoSeleccionado) return;
    if (this.form.diasLaborados === null) {
      this.errorMsg = 'Los días laborados son obligatorios.';
      return;
    }

    this.guardando = true;
    this.errorMsg = '';

    const request = {
      periodoId: this.periodoActivo.id,
      empleadoId: this.empleadoSeleccionado.id,
      ...this.form
    };

    this.asistenciaService.registrar(request).subscribe({
      next: (nueva) => {
        if (!nueva.nombreEmpleado) {
          nueva.nombreEmpleado = this.empleadoSeleccionado!.nombreCompleto;
        }

        const idx = this.asistencias.findIndex(a => a.id === nueva.id);
        if (idx >= 0) {
          this.asistencias[idx] = nueva;
        } else {
          this.asistencias.push(nueva);
        }

        this.guardando = false;
        this.cerrarPanel();
        this.construirTabla(); 
      },
      error: (err) => {
        this.errorMsg = 'Error al guardar. Intenta de nuevo.';
        this.guardando = false;
        this.cdr.detectChanges(); 
        console.error(err);
      }
    });
  }

  cerrarPanel(): void {
    this.empleadoSeleccionado = null;
    this.asistenciaSeleccionada = null;
    this.form = this.formVacio();
    this.errorMsg = '';
  }

  private formVacio() {
    return {
      diasLaborados: 0,
      diasFalta: 0,
      horasExtras25: 0,
      minutosTardanza: 0,
    };
  }
}