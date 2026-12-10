export interface ProveedorDatos {
  obtenerPublicaciones(opciones: {
    cuentaId: string;
    limite?: number;
    maxUsd?: number;
    ejecucionAutorizada: boolean;
  }): Promise<{ idEjecucion: string; registros: unknown[] }>;
}
