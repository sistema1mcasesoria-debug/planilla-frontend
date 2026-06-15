import { CommonModule } from '@angular/common';
import { Component, inject, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../../core/services/auth.service';
import { Router } from '@angular/router';
import { EmpresaCombo, LoginRequest } from '../../../shared/models/auth.model';
import { PeriodoService } from '../../../core/services/periodo.service';

@Component({
  selector: 'app-login',
  imports: [CommonModule, FormsModule],
  templateUrl: './login.html',
  styleUrl: './login.css',
})
export class Login implements OnInit {
  private authService = inject(AuthService);

  private router = inject(Router);

  private periodoService = inject(PeriodoService);
  
  pasoActual: number = 1;
  isLoading: boolean = false;
  errorMensaje: string = '';

  empresas: EmpresaCombo[] = [];
  empresaSeleccionada: EmpresaCombo | null = null;
  
  credenciales: LoginRequest = {
    email: '',
    password: '',
    empresaId: 0
  };

  ngOnInit(): void {
    this.authService.obtenerEmpresasDisponibles().subscribe({
      next: (data) => this.empresas = data
    });
  }

  irAPasoDos(empresa: EmpresaCombo): void {
    this.empresaSeleccionada = empresa;
    this.credenciales.empresaId = empresa.id;
    this.pasoActual = 2;
    this.errorMensaje = '';
  }

  volverAPasoUno(): void {
    this.pasoActual = 1;
    this.empresaSeleccionada = null;
    this.credenciales.password = ''; 
    this.errorMensaje = '';
  }

  iniciarSesion(): void {
    if (!this.credenciales.email || !this.credenciales.password) {
      this.errorMensaje = 'Por favor, complete todos los campos.';
      return;
    }

    this.isLoading = true;
    this.errorMensaje = '';

    this.authService.login(this.credenciales).subscribe({
      next: (response) => {
        this.periodoService.listar().subscribe({
          next: (listaPeriodos) => {
            this.periodoService.inicializarPeriodo(listaPeriodos);
            
            this.isLoading = false;
            this.router.navigate(['/dashboard']);
          },
          error: (err) => {
            console.error('Error cargando periodos en login', err);
            this.isLoading = false;
            this.router.navigate(['/dashboard']);
          }
        });
      },
      error: (err) => {
        this.isLoading = false;
        this.errorMensaje = 'Credenciales incorrectas. Intente nuevamente.';
        console.error(err);
      }
    });
  }
}