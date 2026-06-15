import { Component, inject, OnInit, HostListener } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../../core/services/auth.service';
import { PeriodoService } from '../../../core/services/periodo.service';
import { Periodo } from '../../models/periodo.model';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './navbar.html',
  styleUrl: './navbar.css',
})
export class Navbar implements OnInit {
  private authService = inject(AuthService);
  private periodoService = inject(PeriodoService);

  nombreUsuario = 'Usuario';
  inicial = 'U';
  dropdownAbierto = false;
  mostrarModal = false;
  guardando = false;
  errorMsg = '';
  periodos: Periodo[] = [];
  periodoActivo: Periodo | null = null;

  meses = [
    { valor: 1, nombre: 'Enero' },   { valor: 2, nombre: 'Febrero' },
    { valor: 3, nombre: 'Marzo' },   { valor: 4, nombre: 'Abril' },
    { valor: 5, nombre: 'Mayo' },    { valor: 6, nombre: 'Junio' },
    { valor: 7, nombre: 'Julio' },   { valor: 8, nombre: 'Agosto' },
    { valor: 9, nombre: 'Septiembre' }, { valor: 10, nombre: 'Octubre' },
    { valor: 11, nombre: 'Noviembre' }, { valor: 12, nombre: 'Diciembre' },
  ];

  nuevoForm = this.formVacio();

  ngOnInit(): void {
    if (typeof window !== 'undefined' && localStorage.getItem('usuario')) {
      const usuario = JSON.parse(localStorage.getItem('usuario')!);
      this.nombreUsuario = usuario.nombreCompleto || 'Usuario';
      this.inicial = this.nombreUsuario.charAt(0).toUpperCase();
    }

    // 1. Nos suscribimos a los cambios de periodo activo
    this.periodoService.periodoActivo$.subscribe(p => this.periodoActivo = p);

    // 2. Traemos la lista de la BD y dejamos que el Servicio decida cuál elegir
    this.periodoService.listar().subscribe({
      next: (lista) => {
        this.periodos = lista;
        this.periodoService.inicializarPeriodo(lista); // 👈 MAGIA AQUÍ
      },
      error: (err) => console.error('Error cargando periodos', err)
    });
  }

  toggleDropdown(): void {
    this.dropdownAbierto = !this.dropdownAbierto;
  }

  seleccionar(periodo: Periodo): void {
    this.periodoService.seleccionarPeriodo(periodo); // Esto lo guarda en LocalStorage
    this.dropdownAbierto = false;
  }

  abrirModal(): void {
    this.dropdownAbierto = false;
    this.nuevoForm = this.formVacio();
    this.errorMsg = '';
    this.mostrarModal = true;
  }

  cerrarModal(): void {
    this.mostrarModal = false;
  }

  autocompletarFechas(): void {
    const { anio, mes } = this.nuevoForm;
    if (!anio || !mes) return;

    const inicio = new Date(anio, mes - 1, 1);
    const fin = new Date(anio, mes, 0); 

    this.nuevoForm.fechaInicio = this.formatDate(inicio);
    this.nuevoForm.fechaFin = this.formatDate(fin);
    this.nuevoForm.diasCalendario = fin.getDate();
    this.nuevoForm.descripcion = `Planilla ${this.meses[mes - 1].nombre} ${anio}`;
  }

  crearPeriodo(): void {
    if (!this.nuevoForm.anio || !this.nuevoForm.mes) {
      this.errorMsg = 'El año y mes son obligatorios.';
      return;
    }

    this.guardando = true;
    this.errorMsg = '';

    this.periodoService.crear(this.nuevoForm).subscribe({
      next: (creado) => {
        this.periodos.unshift(creado); // Agregamos a la lista visual
        this.periodoService.seleccionarPeriodo(creado); // Seleccionamos el nuevo
        this.mostrarModal = false;
        this.guardando = false;
      },
      error: (err) => {
        this.errorMsg = 'Error al crear el periodo. Intenta de nuevo.';
        this.guardando = false;
        console.error(err);
      }
    });
  }

  @HostListener('document:click', ['$event'])
  onClickOutside(event: MouseEvent): void {
    const target = event.target as HTMLElement;
    if (!target.closest('.relative')) {
      this.dropdownAbierto = false;
    }
  }

  cerrarSesion(): void {
    this.periodoService.limpiarPeriodo(); // 👈 IMPORTANTE: Limpiar la memoria al salir
    this.authService.logout();
  }

  private formatDate(date: Date): string {
    return date.toISOString().split('T')[0];
  }

  private formVacio() {
    const hoy = new Date();
    return {
      anio: hoy.getFullYear(),
      mes: hoy.getMonth() + 1,
      descripcion: '',
      fechaInicio: '',
      fechaFin: '',
      diasCalendario: 0
    };
  }
}