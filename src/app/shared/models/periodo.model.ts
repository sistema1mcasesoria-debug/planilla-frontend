export interface Periodo {
  id: number;
  anio: number;
  mes: number;
  descripcion: string;
  fechaInicio: string;
  fechaFin: string;
  diasCalendario: number;
  estado: string;
}

export interface PeriodoRequest {
  anio: number;
  mes: number;
  descripcion: string;
  fechaInicio: string;
  fechaFin: string;
  diasCalendario: number;
}