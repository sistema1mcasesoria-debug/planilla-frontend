import {  afterNextRender,Component, inject, OnInit, PLATFORM_ID, ChangeDetectorRef } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { EmpleadoResumen, EmpleadoRequest } from '../../../shared/models/empleado.model';
import { MaestroItem } from '../../../shared/models/maestros.model';
import { EmpleadoService } from '../../../core/services/empleado.service';
import { MaestrosService } from '../../../core/services/maestros.service';
import { ContratoService } from '../../../core/services/contrato.service'; 

@Component({
  selector: 'app-empleados',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './empleados.html',
  styleUrl: './empleados.css',
})
export class Empleados {
  private empleadoService = inject(EmpleadoService);
  private maestrosService = inject(MaestrosService);
  private contratoService = inject(ContratoService);
  private cdr = inject(ChangeDetectorRef);

  empleados: EmpleadoResumen[] = [];
  isLoading: boolean = true; 
  errorMensaje: string = '';

  terminoBusqueda: string = '';

  mostrarFormulario: boolean = false;
  modoEdicion: boolean = false;
  empleadoIdEditando: number | null = null;
  contratoIdEditando: number | null = null;

  areasDisponibles: MaestroItem[] = [];
  cargosDisponibles: MaestroItem[] = [];

  empleadoForm: EmpleadoRequest = this.crearObjetoVacio();
  contratoForm = this.crearContratoVacio();

  seccion1Abierta: boolean = true;
  seccion2Abierta: boolean = true;
  seccion3Abierta: boolean = true;

  seccion4Abierta: boolean = true;
  pensionesDisponibles: MaestroItem[] = [];

  constructor() {
    afterNextRender(() => {
      this.cargarDatosIniciales();
    });
  }

  cargarDatosIniciales(): void {
     this.isLoading = true;

    // Cargar pensiones primero, siempre
    this.maestrosService.listarPensiones().subscribe(p => {
      this.pensionesDisponibles = p;
      this.cdr.detectChanges();
    });

    this.empleadoService.listarEmpleados().subscribe({
      next: (data) => {
        this.empleados = data;
        this.isLoading = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        this.isLoading = false;
        this.errorMensaje = "No se pudo cargar la lista.";
        this.cdr.detectChanges();
        console.error(err);
      }
    });

    this.maestrosService.listarAreas().subscribe(areas => {
      this.areasDisponibles = areas;
      this.cdr.detectChanges();
    });

    this.maestrosService.listarCargos().subscribe(cargos => {
      this.cargosDisponibles = cargos;
      this.cdr.detectChanges();
    });
  }

  esAFP(): boolean {
    if (!this.empleadoForm.pensionId) return false;
    const pension = this.pensionesDisponibles.find(
      p => p.id === Number(this.empleadoForm.pensionId) // 👈 el ngModel a veces devuelve string
    );
    return pension?.nombre?.toUpperCase().includes('AFP') ?? false;
  }

  get empleadosFiltrados(): EmpleadoResumen[] {
    if (!this.terminoBusqueda.trim()) {
      return this.empleados;
    }
    const termino = this.terminoBusqueda.toLowerCase();
    return this.empleados.filter(emp => 
      emp.numeroDocumento.includes(termino) || 
      emp.nombreCompleto.toLowerCase().includes(termino)
    );
  }

  nuevoEmpleado(): void {
    this.empleadoForm = this.crearObjetoVacio();
    this.contratoForm = this.crearContratoVacio(); 
    this.modoEdicion = false;
    this.empleadoIdEditando = null;
    this.contratoIdEditando = null;
    this.seccion1Abierta = true;
    this.seccion2Abierta = true;
    this.seccion3Abierta = true;   
    this.mostrarFormulario = true;
  }

  editarEmpleado(id: number): void {
    if (this.pensionesDisponibles.length === 0) {
      this.maestrosService.listarPensiones().subscribe(p => {
        this.pensionesDisponibles = p;
        this.cdr.detectChanges();
      });
    }
    this.empleadoService.obtenerEmpleado(id).subscribe({
      next: (detalle) => {
        this.empleadoForm = { ...detalle }; 
        this.empleadoIdEditando = id;
        this.modoEdicion = true;
        this.mostrarFormulario = true;
        
        this.contratoService.obtenerContratoVigente(id).subscribe({
          next: (contratoVigente) => {
            if(contratoVigente) {
              this.contratoIdEditando = contratoVigente.id;
              this.contratoForm = {
                tipoContrato: contratoVigente.tipoContrato,
                sueldoBase: contratoVigente.sueldoBase,
                fechaInicio: contratoVigente.fechaInicio,
                fechaFin: contratoVigente.fechaFin || ''
              };
            } else {
              this.contratoIdEditando = null;
              this.contratoForm = this.crearContratoVacio();
            }
            this.cdr.detectChanges();
          }
        });
      },
      error: (err) => console.error("Error cargando detalle", err)
    });
  }

  volverALista(): void {
    this.mostrarFormulario = false;
  }
  
  guardarEmpleado(): void {
    if (this.modoEdicion && this.empleadoIdEditando) {
      this.empleadoService.actualizarEmpleado(this.empleadoIdEditando, this.empleadoForm).subscribe({
        next: () => {
          if(this.contratoIdEditando) {
            const payloadContrato = {
              empleadoId: this.empleadoIdEditando,
              tipoContrato: this.contratoForm.tipoContrato,
              sueldoBase: this.contratoForm.sueldoBase,
              fechaInicio: this.contratoForm.fechaInicio,
              fechaFin: this.contratoForm.fechaFin ? this.contratoForm.fechaFin : null
            };
            this.contratoService.actualizarContrato(this.contratoIdEditando, payloadContrato).subscribe({
              next: () => this.finalizarGuardado()
            });
          } else {
             this.finalizarGuardado();
          }
        },
        error: (err) => console.error('Error al actualizar', err)
      });
    } else {
      this.empleadoService.crearEmpleado(this.empleadoForm).subscribe({
        next: (nuevoEmpleadoRespuesta: any) => {
          const payloadContrato = {
            empleadoId: nuevoEmpleadoRespuesta.id,
            tipoContrato: this.contratoForm.tipoContrato,
            sueldoBase: this.contratoForm.sueldoBase,
            fechaInicio: this.contratoForm.fechaInicio,
            fechaFin: this.contratoForm.fechaFin ? this.contratoForm.fechaFin : null
          };
          this.contratoService.registrarContrato(payloadContrato).subscribe({
            next: () => this.finalizarGuardado(),
            error: (err) => {
              console.error('Error al crear el contrato:', err);
              this.finalizarGuardado(); 
            }
          });
        },
        error: (err) => console.error('Error al crear empleado', err)
      });
    }
  }

  private finalizarGuardado(): void {
    this.mostrarFormulario = false;
    this.cargarDatosIniciales();
  }

  private crearObjetoVacio(): EmpleadoRequest {
    return {
      tipoDocumento: 'DNI', numeroDocumento: '', apellidoPaterno: '', apellidoMaterno: '', nombres: '',
      fechaNacimiento: '', sexo: '', direccion: '', departamento: '', provincia:'',distrito:'', areaId: null, cargoId: null,
      tipoTrabajador: 'QUINTA', tieneAsignacionFamiliar: false, pensionId: null, tipoComisionAFP: '',
      numeroCuentaBancaria: '', banco: '', cuspp: ''
    };
  }

  private crearContratoVacio() {
    return {
      tipoContrato: 'PLAZO_INDETERMINADO',
      sueldoBase: null,
      fechaInicio: '',
      fechaFin: ''
    };
  }
}