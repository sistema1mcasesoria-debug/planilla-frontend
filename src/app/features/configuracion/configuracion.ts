import { Component, inject, afterNextRender, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MaestrosService } from '../../core/services/maestros.service';
import { MaestroItem } from '../../shared/models/maestros.model';

@Component({
  selector: 'app-configuracion',
  standalone: true,
  imports: [FormsModule, CommonModule],
  templateUrl: './configuracion.html',
  styleUrl: './configuracion.css',
})
export class Configuracion {
  private maestrosService = inject(MaestrosService);
  private cdr = inject(ChangeDetectorRef);

  areas: MaestroItem[] = [];
  cargos: MaestroItem[] = [];
  
  nuevaArea: string = '';
  nuevoCargo: string = '';

  isLoading: boolean = true;

  constructor() {
    afterNextRender(() => {
      this.cargarDatos();
    });
  }

  cargarDatos(): void {
    this.isLoading = true;
    
    this.maestrosService.listarAreas().subscribe({
      next: (res) => {
        this.areas = res;
        this.cdr.detectChanges();
      },
      error: (err) => console.error(err)
    });

    this.maestrosService.listarCargos().subscribe({
      next: (res) => {
        this.cargos = res;
        this.isLoading = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        this.isLoading = false;
        console.error(err);
      }
    });
  }

  guardarArea(): void {
    if (!this.nuevaArea.trim()) return;
    
    this.maestrosService.crearArea({ nombreArea: this.nuevaArea }).subscribe({
      next: (res) => {
        this.areas.push(res);
        this.nuevaArea = '';
        this.cdr.detectChanges();
      },
      error: (err) => console.error(err)
    });
  }

  guardarCargo(): void {
    if (!this.nuevoCargo.trim()) return;
    
    this.maestrosService.crearCargo({ nombreCargo: this.nuevoCargo }).subscribe({
      next: (res) => {
        this.cargos.push(res);
        this.nuevoCargo = '';
        this.cdr.detectChanges();
      },
      error: (err) => console.error(err)
    });
  }
}