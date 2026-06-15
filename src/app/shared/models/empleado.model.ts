// Lo que ya tenías para la tabla
export interface EmpleadoResumen {
  id: number;
  tipoDocumento: string;
  numeroDocumento: string;
  nombreCompleto: string;
  cargoNombre:string;
  areaNombre:string;
  area: string;
  cargo: string;
  tipoTrabajador: string;
  activo: boolean;
}

export interface EmpleadoRequest {
  tipoDocumento: string;
  numeroDocumento: string;
  apellidoPaterno: string;
  apellidoMaterno: string;
  nombres: string;
  fechaNacimiento: string;
  sexo: string;
  direccion: string;
  departamento: string;
  provincia: string;
  distrito: string;
  areaId: number | null;
  cargoId: number | null;
  tipoTrabajador: string;
  tieneAsignacionFamiliar: boolean;
  pensionId: number | null;
  tipoComisionAFP: string;
  numeroCuentaBancaria: string;
  banco: string;
  cuspp: string;
}

export interface EmpleadoDetalle extends EmpleadoRequest {
  id: number;
  activo: boolean;
}