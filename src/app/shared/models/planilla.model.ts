export interface PlanillaResumen {
  cabeceraId: number;
  documentoEmpleado: string;
  nombreEmpleado: string;
  diasComputables: number;
  totalIngresos: number;
  totalDescuentos: number;
  netoPagar: number;
}

export interface BoletaDetalle {
  codigoPlame: string;
  descripcion: string;
  tipoConcepto: string;
  monto: number;
}

export interface BoletaResponse {
  rucEmpresa: string;
  razonSocialEmpresa: string;    // Corregido
  documentoEmpleado: string;     // Corregido
  nombreCompleto: string;        // Corregido
  cargo: string;
  afpUOnp: string;               // Corregido
  cuspp: string;
  periodoDescripcion: string;    // Corregido
  diasLaborados: number;         // Corregido
  totalIngresos: number;
  totalDescuentos: number;
  netoAPagar: number;            // Corregido
  totalAportesEmpleador: number;
  fechaIngreso: string;
  banco: string;
  cuenta: string;                // Corregido
  detalles: BoletaDetalle[];
}