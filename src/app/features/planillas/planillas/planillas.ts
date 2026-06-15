import { Component, inject, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { forkJoin } from 'rxjs'; 

import { PeriodoService } from '../../../core/services/periodo.service';
import { PlanillaService } from '../../../core/services/planilla.service';
import { PlanillaResumen, BoletaResponse } from '../../../shared/models/planilla.model';

@Component({
  selector: 'app-planillas',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './planillas.html',
  styleUrls: ['./planillas.css']
})
export class Planillas implements OnInit {
  private planillaService = inject(PlanillaService);
  private periodoService = inject(PeriodoService);
  private cdr = inject(ChangeDetectorRef);

  cerrando = false;

  periodoActivo: any = null;
  resumenPlanilla: (PlanillaResumen & { seleccionado?: boolean })[] = [];
  
  boletasAImprimir: BoletaResponse[] = [];
  vistaActiva: 'tabla' | 'visor' = 'tabla'; 
  seleccionarTodo = false;

  cargando = false;
  procesando = false;

  ngOnInit(): void {
    // Usamos el valor actual del behaviorSubject directamente primero
    const periodoActual = this.periodoService.periodoActivo;
    if (periodoActual) {
      this.periodoActivo = periodoActual;
      this.cargarPlanilla();
    }

    // Luego escuchamos cambios futuros
    this.periodoService.periodoActivo$.subscribe(periodo => {
      if (periodo && this.periodoActivo?.id !== periodo.id) {
        this.periodoActivo = periodo;
        this.cargarPlanilla();
      }
    });
  }

  cargarPlanilla(): void {
    if (!this.periodoActivo) return;
    
    this.cargando = true;
    this.vistaActiva = 'tabla';
    this.seleccionarTodo = false;
    this.cdr.detectChanges(); // Forzamos mostrar el spinner

    this.planillaService.listarPorPeriodo(this.periodoActivo.id).subscribe({
      next: (data: PlanillaResumen[]) => {
        this.resumenPlanilla = data.map(item => ({ ...item, seleccionado: false }));
        this.cargando = false;
        this.cdr.detectChanges(); // Forzamos mostrar la tabla
      },
      error: () => {
        this.cargando = false;
        this.cdr.detectChanges();
      }
    });
  }

  procesarPlanilla(): void {
    if (!this.periodoActivo) return;
    this.procesando = true;
    this.cdr.detectChanges();
    
    this.planillaService.procesar(this.periodoActivo.id).subscribe({
      next: () => {
        this.procesando = false;
        this.cargarPlanilla();
      },
      error: (err) => {
        console.error('Error al procesar', err);
        this.procesando = false;
        this.cdr.detectChanges();
      }
    });
  }

  toggleSeleccionarTodo(): void {
    this.resumenPlanilla.forEach(res => res.seleccionado = this.seleccionarTodo);
  }

  verificarSeleccion(): void {
    this.seleccionarTodo = this.resumenPlanilla.length > 0 && this.resumenPlanilla.every(res => res.seleccionado);
  }

  get haySeleccionados(): boolean {
    return this.resumenPlanilla.some(res => res.seleccionado);
  }

  get cantidadSeleccionados(): number {
    return this.resumenPlanilla.filter(res => res.seleccionado).length;
  }

  abrirBoleta(idCabecera: number): void {
    this.cargando = true;
    this.cdr.detectChanges(); // Mostramos el spinner
    
    this.planillaService.verBoleta(idCabecera).subscribe({
      next: (boleta: BoletaResponse) => {
        this.boletasAImprimir = [boleta]; 
        this.vistaActiva = 'visor';
        this.cargando = false;
        this.cdr.detectChanges(); // Mostramos el visor
      },
      error: (err) => {
        console.error('Error al cargar la boleta:', err);
        this.cargando = false;
        this.cdr.detectChanges();
      }
    });
  }

  generarVisorBoletas(): void {
    const seleccionados = this.resumenPlanilla.filter(r => r.seleccionado);
    if (seleccionados.length === 0) return;

    this.cargando = true;
    this.cdr.detectChanges(); // Mostramos el spinner

    const peticiones = seleccionados.map(r => this.planillaService.verBoleta(r.cabeceraId));

    forkJoin(peticiones).subscribe({
      next: (boletasRecibidas: BoletaResponse[]) => {
        this.boletasAImprimir = boletasRecibidas;
        this.vistaActiva = 'visor';
        this.cargando = false;
        this.cdr.detectChanges(); // Dibujamos todos los PDF
      },
      error: (err) => {
        console.error('Error al cargar las boletas:', err);
        this.cargando = false;
        this.cdr.detectChanges();
      }
    });
  }
  // En lugar de usar confirm() directamente
  cerrarPeriodo(): void {
    if (!this.periodoActivo) return;
    
    // Verificamos si estamos en el navegador
    if (typeof window !== 'undefined') {
        const confirmacion = confirm('¿Estás seguro de cerrar este periodo?');
        if (!confirmacion) return;
    }

    this.cerrando = true;
    this.cdr.detectChanges();

    this.planillaService.cerrarPeriodo(this.periodoActivo.id).subscribe({
      next: () => {
        if (typeof window !== 'undefined') alert('Periodo cerrado');
        this.periodoActivo.estado = 'CERRADO';
        this.cerrando = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        this.cerrando = false;
        this.cdr.detectChanges();
      }
    });
  }
  volverTabla(): void {
    this.vistaActiva = 'tabla';
    this.boletasAImprimir = [];
    this.cdr.detectChanges();
  }

  imprimirPDF(): void {
    window.print();
  }

  getIngresos(boleta: BoletaResponse) {
    return boleta.detalles.filter(d => d.tipoConcepto === 'INGRESO');
  }
  getDescuentos(boleta: BoletaResponse) {
    return boleta.detalles.filter(d => d.tipoConcepto === 'DESCUENTO');
  }
  getAportes(boleta: BoletaResponse) {
    return boleta.detalles.filter(d => d.tipoConcepto === 'APORTE_EMPLEADOR');
  }
}