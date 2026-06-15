// Lo que enviamos al backend de Spring Boot
export interface LoginRequest {
  email: string;
  password: string;
  empresaId: number; // Agregamos el ID de la empresa seleccionada
}

// Lo que nos responde Spring Boot (El token y los datos del usuario)
export interface LoginResponse {
  token: string;
  nombreCompleto: string;
  rol: string;
  empresaId: number;
}

// Solo para el combo de selección del Paso 1
export interface EmpresaCombo {
  id: number;
  razonSocial: string;
  ruc: string;
}