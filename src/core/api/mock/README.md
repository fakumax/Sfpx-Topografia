# Modo Demo / Mock Data

Este proyecto incluye un sistema de datos falsos (mock) que permite ejecutar la aplicación sin necesidad de conectarse a SharePoint real.

## ¿Para qué sirve?

- **Desarrollo local**: Desarrollar sin depender de listas de SharePoint
- **Demos**: Mostrar la aplicación funcionando sin configurar el entorno
- **Testing**: Probar funcionalidades con datos controlados
- **Offline**: Trabajar sin conexión a internet

## Cómo activar/desactivar

Edita el archivo `src/core/api/mock/mockConfig.ts`:

```typescript
// Cambiar a true para usar datos mock (demo)
// Cambiar a false para conectarse a SharePoint real
export const USE_MOCK_DATA = true;
```

## Mocks disponibles

| Mock | Descripción | Datos de ejemplo |
|------|-------------|------------------|
| `SolicitudMock` | Solicitudes de topografía | 5 solicitudes con diferentes estados |
| `SectorMock` | Sectores/departamentos | Geología, Ingeniería, Proyectos, etc. |
| `TipoServicioMock` | Tipos de servicio | Topografía, Geodesia, Cartografía, etc. |
| `ZonaBloqueMock` | Zonas y bloques operativos | Loma Campana, El Orejano, Bandurria Sur, etc. |
| `ServicioSolicitadoMock` | Servicios específicos | Relevamiento, Replanteo, Control de obra, etc. |
| `HistorialSolicitudMock` | Historial de cambios | Cambios de estado con fechas y comentarios |
| `UserMock` | Usuarios del sistema | Usuarios de demo con emails ficticios |

## Configuración adicional

### Delay de red simulado

Para hacer la demo más realista, puedes configurar un delay:

```typescript
// En mockConfig.ts
export const MOCK_DELAY_MS = 300; // milisegundos (0 = instantáneo)
```

### Mensaje de advertencia

Cuando el modo demo está activo, se muestra este mensaje:
> ⚠️ MODO DEMO: Usando datos de prueba. Los cambios no se guardarán en SharePoint.

## Cómo usar los mocks en tu código

### Opción 1: Usar getDatasource helper

```typescript
import { 
  SolicitudDataSource, 
  SolicitudMock, 
  getDatasource 
} from '../core/api';

// Automáticamente elige mock o real según USE_MOCK_DATA
const datasource = getDatasource(
  new SolicitudDataSource("Solicitudes"),
  new SolicitudMock()
);
```

### Opción 2: Importar directamente

```typescript
import { USE_MOCK_DATA } from '../core/api/mock';
import SolicitudMock from '../core/api/mock/SolicitudMock';
import SolicitudDataSource from '../core/api/Solicitud/SolicitudDataSource';

const datasource = USE_MOCK_DATA 
  ? new SolicitudMock() 
  : new SolicitudDataSource("Solicitudes");
```

## Agregar más datos mock

Para agregar más datos de prueba, edita el archivo correspondiente en `src/core/api/mock/`:

```typescript
// Ejemplo: agregar una nueva solicitud
const mockSolicitudes: Solicitud[] = [
  // ... solicitudes existentes ...
  new Solicitud({
    Id: 6,
    Title: "SOL-006",
    Estado: "Borrador",
    // ... más campos
  }),
];
```

## Logs en consola

Cuando usas datos mock, verás logs en la consola del navegador:

```
📋 [MOCK] Obteniendo solicitudes...
➕ [MOCK] Agregando solicitud...
✏️ [MOCK] Editando solicitud...
🗑️ [MOCK] Eliminando solicitud...
🔍 [MOCK] Obteniendo solicitud por ID...
```

## Notas importantes

1. **Los cambios no persisten**: En modo mock, los datos vuelven a su estado inicial al recargar la página
2. **Usuarios simulados**: El usuario actual es siempre "Juan Pérez" y tiene acceso a todos los grupos
3. **Archivos**: Los uploads de archivos no se guardan en modo mock
4. **Emails**: Los correos no se envían en modo mock
