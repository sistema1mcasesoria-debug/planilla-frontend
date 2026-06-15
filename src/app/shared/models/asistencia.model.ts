export interface AsistenciaResumen {
  id: number;
  nombreEmpleado: string;
  periodoDescripcion: string;
  diasLaborados: number;
  diasFalta: number;
  diasSubsidio: number;
  diasVacaciones: number;
  horasExtras25: number;
  horasExtras35: number;
  minutosTardanza: number;
}

export interface AsistenciaRequest {
  periodoId: number;
  empleadoId: number;
  diasLaborados: number;
  diasFalta: number;
  horasExtras25: number;
  minutosTardanza: number;
}