# Siesa Agents Frontend

Frontend del módulo **Siesa Agents** construido con Clean Architecture, Micro-Frontend (Single-SPA) y las últimas versiones del stack React.

## Stack

| Categoría | Librería | Versión |
|-----------|----------|---------|
| Framework | React | ^19 |
| Routing | @tanstack/react-router | ^1.120.5 |
| Server State | @tanstack/react-query | ^5.90.19 |
| Bundler | Vite | ^6 |
| Styling | Tailwind CSS | ^4 |
| Validación | Zod | ^4 |
| Formularios | react-hook-form | ^7 |
| HTTP Client | Axios | ^1.13 |
| UI Components | siesa-ui-kit | ^1.0.109 |
| Micro-Frontend | single-spa-react | ^6 |
| Notificaciones | sonner | ^2 |
| Iconos | @heroicons/react | ^2.2 |

## Arquitectura

El proyecto implementa **Clean Architecture por módulos**. Cada módulo bajo `src/modules/` sigue 4 capas con dependencias que fluyen hacia adentro:

```
Presentation → Application → Infrastructure → Domain
```

### Estructura de carpetas

```
src/
├── App.tsx                        # Providers + RouterProvider
├── main.tsx                       # Entry point standalone
├── spa.tsx                        # Entry point MFE (Single-SPA)
├── index.css
│
├── config/
│   ├── api-client.ts              # Axios client con interceptores
│   ├── query-client.ts            # TanStack Query config + error toasts
│   ├── navigation.tsx             # Items de navegación + filterByPermissions()
│   ├── permissions.ts             # Constantes RBAC (AGENTS_PERMISSIONS)
│   └── env.ts                     # Variables de entorno tipadas
│
├── hooks/
│   └── useAuth.ts                 # Hook unificado MFE/standalone
│
├── lib/
│   ├── utils.ts                   # cn() para className condicional
│   └── mock/
│       ├── agentes.mock.ts        # BD en memoria — swap por Axios cuando haya backend
│       └── colaboradores.mock.ts
│
├── providers/
│   └── ShellAuthProvider.tsx      # Context de autenticación (MFE o standalone)
│
├── types/
│   ├── app-error.ts               # AppError + isAppError()
│   └── shell-contract.ts          # Contrato ShellCustomProps
│
├── modules/
│   ├── agentes/
│   │   ├── domain/
│   │   │   └── agente.types.ts           # Agente, CreateAgenteDto, UpdateAgenteDto
│   │   ├── application/
│   │   │   ├── schemas/agente.schema.ts  # Zod schema + AgenteFormValues
│   │   │   └── hooks/
│   │   │       ├── useAgentes.ts
│   │   │       ├── useCreateAgente.ts
│   │   │       ├── useUpdateAgente.ts
│   │   │       └── useDeleteAgente.ts
│   │   ├── infrastructure/
│   │   │   ├── api/agente.api.ts         # Capa HTTP (mock → Axios en producción)
│   │   │   └── service/agente.service.ts # Adapta API al contrato CrudService<T>
│   │   └── presentation/
│   │       └── pages/AgentesPage.tsx
│   │
│   └── colaboradores/             # Misma estructura que agentes/
│
└── routes/
    ├── __root.tsx                 # Ruta raíz
    ├── _app.tsx                   # Layout: LayoutBase + Outlet + nav activa
    ├── _app/
    │   ├── index.tsx              # Redirect → /agentes
    │   ├── agentes.tsx
    │   └── colaboradores.tsx
    └── routeTree.gen.ts           # Generado automáticamente — no editar
```

## Modos de ejecución

### Standalone (desarrollo local)

```bash
npm install
npm run dev
```

Levanta la app completa en `http://localhost:3010`. Todos los permisos habilitados por defecto. Los datos viven en memoria (mock).

### MFE — dentro del Shell Siesa

```bash
npm run dev:mfe
```

Compila en modo watch y sirve los assets en el puerto `4004` para ser consumidos por el Shell vía Single-SPA. El Shell inyecta `authContext` y `bffBaseUrl` al montar el módulo.

## Conectar al backend real

Los archivos `infrastructure/api/*.api.ts` están preparados para el swap. Cada uno incluye el comentario de reemplazo:

```typescript
// Reemplazar con:
import { apiClient } from '@/config/api-client'
getAll: async (params) => (await apiClient.get('/agentes', { params })).data,
```

El cliente Axios está en `src/config/api-client.ts` con interceptores de request (headers) y response (normalización de errores a `AppError`).

## Módulos

### Agentes

| Campo | Tipo | Reglas |
|-------|------|--------|
| codigo | text | Requerido · max 20 · readonly en edición |
| nombre | text | Requerido · max 100 |
| correo | text | Requerido · email válido |
| telefono | text | 7–20 caracteres |
| especialidad | select | Ventas / Soporte / Operaciones / Desarrollo |
| estado | select | Activo / Inactivo / Suspendido |
| fechaIngreso | date | Requerido |

### Colaboradores

| Campo | Tipo | Reglas |
|-------|------|--------|
| identificacion | text | Requerido · 6–10 chars · readonly en edición |
| nombres | text | Requerido · max 100 |
| apellidos | text | Requerido · max 100 |
| cargo | select | Analista / Coordinador / Director / Auxiliar / Gerente |
| departamento | select | TI / Comercial / RRHH / Finanzas / Operaciones |
| salario | number | Mayor a 0 |
| estado | select | Activo / Inactivo |

## RBAC — Permisos

Los permisos están definidos en `src/config/permissions.ts`:

```
agents.agentes.read / create / update / delete
agents.colaboradores.read / create / update / delete
```

En modo standalone todos los permisos están habilitados. En modo MFE los provee el Shell vía `ShellAuthProvider`.

## Scripts

| Comando | Descripción |
|---------|-------------|
| `npm run dev` | Servidor de desarrollo standalone (puerto 3010) |
| `npm run dev:standalone` | Igual al anterior con config explícita |
| `npm run dev:mfe` | Build watch + serve para integración con Shell |
| `npm run build` | Compilación de producción |
| `npm run preview` | Vista previa del build |
| `npm run lint` | Linting con ESLint |
