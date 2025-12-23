/**
 * Exportaciones de todos los mocks disponibles
 * 
 * Usar estos mocks cuando USE_MOCK_DATA = true en mockConfig.ts
 */

// Configuración
export { USE_MOCK_DATA, MOCK_WARNING_MESSAGE, MOCK_USER_ROLE } from './mockConfig';

// Mocks de entidades
export { default as SolicitudMock } from './SolicitudMock';
export { default as SectorMock } from './SectorMock';
export { default as TipoServicioMock } from './TipoServicioMock';
export { default as ZonaBloqueMock } from './ZonaBloqueMock';
export { default as ServicioSolicitadoMock } from './ServicioSolicitadoMock';
export { default as HistorialSolicitudMock } from './HistorialSolicitudMock';
export { default as UserMock, mockUsuarios, currentMockUser } from './UserMock';

// Mocks de locaciones y archivos
export * from './LocacionesMock';
export * from './ArchivosMock';
