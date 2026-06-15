import { Component, inject, OnInit } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { CommonModule } from '@angular/common'; 
import { PeriodoService } from '../../../core/services/periodo.service';
import { Periodo } from '../../models/periodo.model';
@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [RouterLink, RouterLinkActive, CommonModule],
  templateUrl: './sidebar.html',
  styleUrl: './sidebar.css',
})
export class Sidebar implements OnInit {
  private periodoService = inject(PeriodoService);

  periodoActual: Periodo | null = null;

  ngOnInit(): void {
    // 🌟 Magia Reactiva: Como el Navbar ya hace la petición HTTP y selecciona el periodo,
    // el Sidebar SOLO se suscribe para recibir el dato en tiempo real.
    this.periodoService.periodoActivo$.subscribe(periodo => {
      this.periodoActual = periodo;
    });
  }
}