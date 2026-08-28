# BaseBackend

Plantilla base para el desarrollo de aplicaciones Backend en **.NET 10** con **Clean Architecture**, **Entity Framework Core** y **PostgreSQL**. Diseñada para que los equipos de desarrollo partan de una base sólida, organizada y fácil de escalar sin partir desde cero.

---

## Propósito

Este repositorio entrega una estructura de proyecto lista para producción que resuelve las decisiones arquitectónicas más comunes:

- Separación de responsabilidades en capas (Clean Architecture)
- Persistencia con EF Core + PostgreSQL (migraciones incluidas)
- Validación declarativa de requests con FluentValidation
- Manejo global de errores con respuestas en formato `ProblemDetails` (RFC 9457)
- Health checks para liveness y readiness
- Documentación interactiva de la API con Scalar (solo en Development)
- Patrón Result para manejo explícito de errores sin excepciones
- Dapr como sidecar para state management y pub/sub
- Docker multi-stage build + Compose con infraestructura completa

Lo que **no** incluye (deliberadamente): autenticación, autorización, multitenancy, caché distribuida propia. Estas capas se agregan por encima según la necesidad del proyecto.

---

## Arquitectura

```
BaseBackend/
├── BaseBackend.API/              # Capa de Presentación — Minimal API, endpoints HTTP
├── BaseBackend.Application/      # Capa de Aplicación — Casos de uso, servicios, validaciones
├── BaseBackend.Domain/           # Capa de Dominio — Entidades, interfaces, patrón Result
├── BaseBackend.Infrastructure/   # Capa de Infraestructura — EF Core, repositorios, PostgreSQL
│
├── BaseBackend.Tests/            # Pruebas unitarias con xUnit, FluentAssertions y Moq
│
├── dapr/components/              # Componentes Dapr (statestore, pubsub)
├── Dockerfile                    # Multi-stage build para producción
└── docker-compose.yml            # Infraestructura completa: API + Dapr sidecar + PostgreSQL + Redis
```

### Flujo de dependencias

```
API → Application → Domain
      Infrastructure → Application, Domain
```

La capa de **Domain** no tiene dependencias externas. La **Infrastructure** implementa las interfaces definidas en Domain/Application.

---

## Configuración del SDK y herramientas

### `global.json`

Fija la versión del SDK de .NET para garantizar builds reproducibles en todos los entornos:

```json
{
  "sdk": {
    "version": "10.0.101",
    "rollForward": "latestFeature"
  }
}
```

`rollForward: latestFeature` permite usar parches más nuevos dentro del mismo feature band sin romper la compatibilidad.

### `Directory.Build.props`

Propiedades MSBuild compartidas por **todos** los proyectos de la solución. No es necesario repetirlas en cada `.csproj`:

```xml
<PropertyGroup>
  <TargetFramework>net10.0</TargetFramework>
  <LangVersion>latest</LangVersion>
  <Nullable>enable</Nullable>
  <ImplicitUsings>enable</ImplicitUsings>
  <TreatWarningsAsErrors>true</TreatWarningsAsErrors>
</PropertyGroup>
```

`TreatWarningsAsErrors` obliga a mantener el código limpio — el build falla si hay warnings. Usar `dotnet format` para mantener consistencia de estilo.

### `Directory.Packages.props` — Central Package Management

Centraliza **todas** las versiones de NuGet en un único archivo. Los `.csproj` individuales referencian paquetes **sin** especificar versión:

```xml
<!-- En Directory.Packages.props -->
<PackageVersion Include="FluentValidation" Version="11.11.0" />

<!-- En un .csproj individual -->
<PackageReference Include="FluentValidation" />   <!-- sin Version -->
```

Esto elimina conflictos de versiones entre proyectos y facilita las actualizaciones masivas.

### `nuget.config` — Package Source Mapping

Controla de qué feeds se resuelve cada paquete. La configuración base solo permite `nuget.org` y borra cualquier fuente heredada del entorno del desarrollador:

```xml
<packageSources>
  <clear />
  <add key="nuget.org" value="https://api.nuget.org/v3/index.json" />
</packageSources>
```

Para agregar un feed privado (por ejemplo Artifactory o GitHub Packages), añadirlo en `<packageSources>` **y** en `<packageSourceMapping>` con los patrones correspondientes. Ver comentarios en el archivo.

---

## Paquetes NuGet incluidos

| Proyecto | Paquete | Propósito |
|---|---|---|
| `Application` | `FluentValidation` | Validación declarativa de requests |
| `Application` | `FluentValidation.DependencyInjectionExtensions` | Registro automático de validadores |
| `Infrastructure` | `Microsoft.EntityFrameworkCore` | ORM |
| `Infrastructure` | `Microsoft.EntityFrameworkCore.Design` | Herramientas de migraciones |
| `Infrastructure` | `Npgsql.EntityFrameworkCore.PostgreSQL` | Driver PostgreSQL para EF Core |
| `Infrastructure` | `linq2db.EntityFrameworkCore` | Queries LINQ avanzadas sobre EF Core |
| `Infrastructure` | `System.Linq.Dynamic.Core` | Filtros y ordenamiento dinámico |
| `Infrastructure` | `LinqKit.Microsoft.EntityFrameworkCore` | Predicados composables (ExpressionStarter) |
| `API` | `Scalar.AspNetCore` | UI de documentación de API (reemplaza Swagger) |
| `API` | `Microsoft.Extensions.Diagnostics.HealthChecks.EntityFrameworkCore` | Health check de base de datos |
| `API` | `Dapr.AspNetCore` | Integración Dapr: cliente, pub/sub, state store |
| `UnitTests` | `xunit` | Framework de pruebas |
| `UnitTests` | `FluentAssertions` | Aserciones legibles |
| `UnitTests` | `Moq` | Mocking de dependencias |

---

## Qué incluye como base

### Domain
- `BaseEntity` — entidad base con `Id` (Guid), `CreatedAt`, `UpdatedAt`
- `Result<T>` — patrón Result para retornar éxito o error sin lanzar excepciones
- `IRepository<T>` — interfaz genérica de repositorio (CRUD + Find + Exists)

### Application
- `IApplicationDbContext` — interfaz del contexto de BD expuesta hacia Application
- `DependencyInjection.AddApplication()` — registro automático de validadores FluentValidation

### Infrastructure
- `ApplicationDbContext` — DbContext con auto-stamp de `UpdatedAt` en SaveChanges
- `Repository<T>` — implementación genérica de `IRepository<T>`
- `DependencyInjection.AddInfrastructure()` — registro de EF Core con Npgsql y repositorios

### API
- Health check en `/health` (liveness) y `/health/ready` (readiness con BD)
- Documentación interactiva en `/scalar` (solo en Development)
- Manejo global de errores — ver sección [Manejo global de errores](#manejo-global-de-errores)
- Endpoints de ejemplo Dapr en `/api/v1/dapr-example` — ver sección [Dapr](#dapr)

---

## Docker

### Dockerfile — Multi-stage build

El `Dockerfile` usa tres etapas para optimizar el tamaño de la imagen final y el cache de capas:

```
Stage 1: restore   → SDK image — copia solo los .csproj y archivos de configuración,
                     luego ejecuta dotnet restore. Esta capa se cachea mientras
                     las dependencias no cambien.

Stage 2: publish   → SDK image — copia el código fuente y ejecuta dotnet publish
                     en Release sin re-restaurar.

Stage 3: final     → Runtime image (aspnet:10.0) — imagen mínima, solo contiene
                     el binario publicado. No incluye el SDK.
```

La imagen final expone el puerto **8080** y corre con `ENTRYPOINT ["dotnet", "BaseBackend.API.dll"]`.

**Por qué importa el orden del COPY:** copiar primero los `.csproj` y solo después el código fuente garantiza que Docker reutilice la capa de `restore` en cada build hasta que cambien las dependencias — los rebuilds son significativamente más rápidos.

### `docker-compose.yml` — Infraestructura completa

Levanta cuatro servicios coordinados:

| Servicio | Imagen | Puerto expuesto | Propósito |
|---|---|---|---|
| `postgres` | `postgres:17` | `5432` | Base de datos principal |
| `redis` | `redis:7-alpine` | `6379` | Backend para Dapr state store y pub/sub |
| `api` | build local | — | La aplicación .NET (sin puerto propio) |
| `api-dapr` | `daprio/daprd:latest` | `5086` (API), `3500` (Dapr HTTP) | Sidecar Dapr del API |

**Nota de red:** el servicio `api` usa `network_mode: "service:api-dapr"`, lo que hace que ambos contenedores compartan el mismo stack de red. Esto es el requisito del modelo sidecar de Dapr — la app y el sidecar se comunican vía `localhost`.

#### Levantar el entorno completo

```bash
docker compose up --build
```

La API queda accesible en `http://localhost:5086` y el sidecar Dapr en `http://localhost:3500`.

#### Solo la infraestructura (desarrollo local sin Docker para la API)

```bash
docker compose up postgres redis api-dapr
```

Luego correr la API con `dotnet run` apuntando al sidecar en `localhost:3500`.

#### Detener y limpiar

```bash
docker compose down          # detiene contenedores
docker compose down -v       # detiene y elimina volúmenes (borra datos de BD)
```

---

## Dapr

[Dapr](https://dapr.io) (Distributed Application Runtime) se integra como **sidecar** junto a la API. El sidecar abstrae infraestructura distribuida (state stores, pub/sub, service invocation, secretos) detrás de una API HTTP/gRPC estable, sin acoplar el código a Redis, Kafka, AWS, etc.

### Modelo sidecar

```
┌─────────────────────────────────────────────────────────┐
│  Contenedor: api-dapr  (comparte red con api)           │
│                                                         │
│   ┌──────────────────┐      localhost:3500              │
│   │  BaseBackend.API │ ──────────────────► Dapr sidecar │
│   │    :8080         │ ◄────────────────── (daprd)      │
│   └──────────────────┘      localhost:50001 (gRPC)      │
│                                    │                    │
└────────────────────────────────────┼────────────────────┘
                                     │
                    ┌────────────────┴────────────────┐
                    │           Redis :6379            │
                    │  (state store + pub/sub backend) │
                    └─────────────────────────────────┘
```

La aplicación **nunca habla directamente con Redis** — lo hace a través del sidecar. Para cambiar el backend (por ejemplo de Redis a Azure Service Bus para pub/sub) basta con reemplazar el componente YAML; el código C# no cambia.

### Componentes incluidos (`dapr/components/`)

#### `statestore.yaml` — State Store

Backed por Redis. Permite guardar y recuperar estado clave-valor de forma transaccional:

```yaml
apiVersion: dapr.io/v1alpha1
kind: Component
metadata:
  name: statestore
spec:
  type: state.redis
  version: v1
  metadata:
    - name: redisHost
      value: "redis:6379"
```

#### `pubsub.yaml` — Pub/Sub

Backed por Redis Streams. Permite publicar eventos y suscribirse a topics de forma desacoplada:

```yaml
apiVersion: dapr.io/v1alpha1
kind: Component
metadata:
  name: pubsub
spec:
  type: pubsub.redis
  version: v1
  metadata:
    - name: redisHost
      value: "redis:6379"
```

### Integración en `Program.cs`

```csharp
// Registra DaprClient para inyección en handlers y endpoints
builder.Services.AddDaprClient();

// Habilita el middleware CloudEvents (necesario para recibir mensajes pub/sub)
app.UseCloudEvents();

// Registra el endpoint de descubrimiento de suscripciones que Dapr llama al iniciar
app.MapSubscribeHandler();
```

### Endpoints de ejemplo (`/api/v1/dapr-example`)

Los endpoints en `API/Endpoints/DaprExampleEndpoints.cs` demuestran las dos capacidades principales:

#### State Store

| Método | Ruta | Descripción |
|---|---|---|
| `POST` | `/api/v1/dapr-example/state/{key}` | Guarda un `OrderEvent` en el state store con la clave dada |
| `GET` | `/api/v1/dapr-example/state/{key}` | Recupera un `OrderEvent` por clave |

```csharp
// Guardar estado
await dapr.SaveStateAsync("statestore", key, value);

// Recuperar estado
var value = await dapr.GetStateAsync<OrderEvent>("statestore", key);
```

#### Pub/Sub

| Método | Ruta | Descripción |
|---|---|---|
| `POST` | `/api/v1/dapr-example/publish` | Publica un `OrderEvent` en el topic `orders` |
| `POST` | `/api/v1/dapr-example/orders` | Handler de suscripción — Dapr entrega aquí los mensajes del topic |

```csharp
// Publicar evento
await dapr.PublishEventAsync("pubsub", "orders", order);

// Suscribirse a un topic (Dapr descubre este endpoint automáticamente)
group.MapPost("/orders", [Topic("pubsub", "orders")] (OrderEvent order) => { ... });
```

### Cómo agregar un componente nuevo

1. Crear el YAML en `dapr/components/` (por ejemplo `secretstore.yaml`)
2. El volumen en `docker-compose.yml` monta `./dapr/components:/components:ro` — el sidecar lo detecta automáticamente al iniciar
3. No hay cambios en el código C# salvo inyectar `DaprClient` donde se necesite

### Correr con Dapr localmente (sin Docker)

Si se prefiere correr la API con `dotnet run` y el sidecar por separado (requiere [Dapr CLI](https://docs.dapr.io/getting-started/install-dapr-cli/)):

```bash
dapr run \
  --app-id basebackend-api \
  --app-port 5086 \
  --resources-path ./dapr/components \
  -- dotnet run --project BaseBackend.API
```

---

## Manejo global de errores

Toda excepción no capturada es interceptada por `GlobalExceptionHandler` y convertida en una respuesta `ProblemDetails` estándar (RFC 9457) antes de llegar al cliente. No es necesario usar `try/catch` en los endpoints.

### Arquitectura del sistema

```
Excepción lanzada (Application / Domain)
        │
        ▼
app.UseExceptionHandler()                    ← middleware registrado en Program.cs
        │
        ▼
GlobalExceptionHandler.TryHandleAsync()      ← API/Infrastructure/GlobalExceptionHandler.cs
        │
        ├── Recorre IExceptionMapper[] en orden de registro
        │
        ├── ValidationExceptionMapper   → 400  ValidationProblemDetails
        ├── NotFoundExceptionMapper     → 404  ProblemDetails
        ├── ForbiddenExceptionMapper    → 403  ProblemDetails
        ├── ConflictExceptionMapper     → 409  ProblemDetails
        └── DefaultExceptionMapper      → 500  ProblemDetails  (fallback, siempre último)
```

### Piezas involucradas

| Archivo | Capa | Responsabilidad |
|---|---|---|
| `Application/Common/Interfaces/IExceptionMapper.cs` | Application | Contrato agnóstico al framework |
| `Application/Common/Models/ExceptionMappingResult.cs` | Application | DTO de salida del mapper (sin tipos HTTP) |
| `Application/Common/Exceptions/*.cs` | Application | Excepciones semánticas del dominio |
| `API/Infrastructure/ExceptionMappers/*.cs` | API | Implementaciones concretas por tipo de excepción |
| `API/Infrastructure/GlobalExceptionHandler.cs` | API | Orquesta mappers y escribe la respuesta HTTP |
| `API/Extensions/ExceptionHandlingExtensions.cs` | API | Registro en DI |

### Excepciones semánticas incluidas

| Excepción | Código HTTP | Cuándo usarla |
|---|---|---|
| `FluentValidation.ValidationException` | 400 | Lanzada por validadores FluentValidation |
| `NotFoundException(entityName, key)` | 404 | Entidad no encontrada en la base de datos |
| `ForbiddenException(message?)` | 403 | Acceso denegado a un recurso |
| `ConflictException(message)` | 409 | Conflicto de estado (duplicados, reglas de negocio) |

### Formato de respuesta

**Error de validación (400)**
```json
{
  "title": "Validation failed",
  "status": 400,
  "detail": "One or more validation errors occurred.",
  "errors": {
    "Name": ["'Name' must not be empty."],
    "Price": ["'Price' must be greater than '0'."]
  }
}
```

**Error semántico (404, 403, 409)**
```json
{
  "title": "Resource not found",
  "status": 404,
  "detail": "Entity 'Product' with key '3fa85f64' was not found."
}
```

**Error no controlado (500)**
```json
{
  "title": "Internal server error",
  "status": 500,
  "detail": "An unexpected error occurred. Please try again later."
}
```

### Cómo agregar un mapper nuevo

Para manejar una excepción propia **sin modificar nada existente**:

**1. Definir la excepción** en `Application/Common/Exceptions/`:
```csharp
public class PaymentFailedException(string reason) : Exception(reason);
```

**2. Crear el mapper** en `API/Infrastructure/ExceptionMappers/`:
```csharp
public class PaymentFailedExceptionMapper : IExceptionMapper
{
    public bool CanMap(Exception exception) => exception is PaymentFailedException;

    public ExceptionMappingResult Map(Exception exception) =>
        new(StatusCode: StatusCodes.Status402PaymentRequired,
            Title: "Payment required",
            Detail: exception.Message);
}
```

**3. Registrar en `Program.cs`** antes de `AddExceptionHandling()`:
```csharp
// Los mappers propios deben registrarse ANTES de AddExceptionHandling()
// para tomar precedencia sobre el DefaultExceptionMapper (fallback 500).
builder.Services.AddExceptionMapper<PaymentFailedExceptionMapper>();
builder.Services.AddExceptionHandling();
```

---

## Requisitos previos

- [.NET 10 SDK](https://dotnet.microsoft.com/download) — versión `10.0.101` o superior dentro del mismo feature band
- [Docker](https://www.docker.com/) y Docker Compose (para levantar la infraestructura completa)
- [Dapr CLI](https://docs.dapr.io/getting-started/install-dapr-cli/) (opcional, solo si se corre sin Docker)
- EF Core Tools: `dotnet tool install --global dotnet-ef`

---

## Configuración inicial

### Opción A — Con Docker (recomendado)

```bash
git clone <repo-url>
cd BaseBackend
docker compose up --build
```

La API queda disponible en `http://localhost:5086` con toda la infraestructura levantada.

### Opción B — Local sin Docker

#### 1. Clonar y restaurar dependencias

```bash
git clone <repo-url>
cd BaseBackend
dotnet restore
```

#### 2. Levantar infraestructura mínima

```bash
docker compose up postgres redis api-dapr
```

#### 3. Configurar la cadena de conexión

Editar `BaseBackend.API/appsettings.Development.json`:

```json
{
  "ConnectionStrings": {
    "DefaultConnection": "Host=localhost;Port=5432;Database=basebackend_dev;Username=admin;Password=postgres1234@"
  }
}
```

#### 4. Crear y aplicar migraciones

```bash
dotnet ef migrations add InitialCreate \
  --project BaseBackend.Infrastructure \
  --startup-project BaseBackend.API

dotnet ef database update \
  --project BaseBackend.Infrastructure \
  --startup-project BaseBackend.API
```

#### 5. Compilar y ejecutar

```bash
dotnet build
dotnet run --project BaseBackend.API
```

#### 6. Ejecutar pruebas

```bash
dotnet test
```

---

## Endpoints disponibles

| Endpoint | Método | Descripción |
|---|---|---|
| `/health` | GET | Liveness check — la app está viva |
| `/health/ready` | GET | Readiness check — incluye verificación de BD |
| `/scalar` | GET | Documentación interactiva (solo Development) |
| `/api/v1/dapr-example/state/{key}` | POST | Guarda estado en Dapr state store |
| `/api/v1/dapr-example/state/{key}` | GET | Recupera estado del Dapr state store |
| `/api/v1/dapr-example/publish` | POST | Publica evento en el topic `orders` |
| `/api/v1/dapr-example/orders` | POST | Handler de suscripción Dapr (topic `orders`) |

---

## Cómo escalarlo

### Agregar un nuevo caso de uso (servicio)

1. Crear la interfaz y el servicio en `Application`:

```csharp
// Application/Features/Products/IProductService.cs
public interface IProductService
{
    Task<Result<Guid>> CreateAsync(CreateProductRequest request, CancellationToken ct = default);
}

// Application/Features/Products/ProductService.cs
public class ProductService(IRepository<Product> repository) : IProductService
{
    public async Task<Result<Guid>> CreateAsync(CreateProductRequest request, CancellationToken ct = default)
    {
        var product = new Product(request.Name, request.Price);
        await repository.AddAsync(product, ct);
        return Result.Success(product.Id);
    }
}

// Application/Features/Products/CreateProductRequest.cs
public record CreateProductRequest(string Name, decimal Price);

// Application/Features/Products/CreateProductValidator.cs
public class CreateProductValidator : AbstractValidator<CreateProductRequest>
{
    public CreateProductValidator()
    {
        RuleFor(x => x.Name).NotEmpty().MaximumLength(200);
        RuleFor(x => x.Price).GreaterThan(0);
    }
}
```

2. Registrar el servicio en `Infrastructure/DependencyInjection.cs`:

```csharp
services.AddScoped<IProductService, ProductService>();
```

3. Registrar el endpoint en `API`:

```csharp
// API/Endpoints/ProductEndpoints.cs
public static class ProductEndpoints
{
    public static RouteGroupBuilder MapProductEndpoints(this RouteGroupBuilder group)
    {
        group.MapPost("/", async (CreateProductRequest request, IProductService service, IValidator<CreateProductRequest> validator) =>
        {
            var validation = await validator.ValidateAsync(request);
            if (!validation.IsValid)
                throw new ValidationException(validation.Errors);

            var result = await service.CreateAsync(request);
            return result.IsSuccess
                ? Results.Created($"/products/{result.Value}", result.Value)
                : Results.BadRequest(result.Error);
        });
        return group;
    }
}

// En Program.cs:
app.MapGroup("/api/v1/products").MapProductEndpoints();
```

### Agregar una entidad nueva

1. Crear la entidad en `Domain/Entities/` heredando de `BaseEntity`
2. Agregar el `DbSet<T>` en `ApplicationDbContext`
3. (Opcional) Crear una configuración de Fluent API en `Infrastructure/Persistence/Configurations/`
4. Crear la migración: `dotnet ef migrations add AddProductTable ...`

### Agregar un repositorio especializado

Si el repositorio genérico no es suficiente:

```csharp
// Domain/Interfaces/IProductRepository.cs
public interface IProductRepository : IRepository<Product>
{
    Task<IReadOnlyList<Product>> GetByPriceRangeAsync(decimal min, decimal max, CancellationToken ct = default);
}

// Infrastructure/Repositories/ProductRepository.cs
public class ProductRepository(ApplicationDbContext context)
    : Repository<Product>(context), IProductRepository
{
    public async Task<IReadOnlyList<Product>> GetByPriceRangeAsync(decimal min, decimal max, CancellationToken ct = default)
        => await DbSet.Where(p => p.Price >= min && p.Price <= max).ToListAsync(ct);
}

// Registrar en Infrastructure/DependencyInjection.cs
services.AddScoped<IProductRepository, ProductRepository>();
```

### Agregar un componente Dapr nuevo

Para agregar, por ejemplo, un secret store o un binding de salida:

1. Crear el YAML en `dapr/components/` siguiendo la [referencia de componentes de Dapr](https://docs.dapr.io/reference/components-reference/)
2. No se requieren cambios en `docker-compose.yml` — el volumen ya monta toda la carpeta
3. Inyectar `DaprClient` donde se necesite y usar la API correspondiente (`GetSecretAsync`, `InvokeBindingAsync`, etc.)

---

## Estructura recomendada para un módulo completo

```
Application/
└── Features/
    └── Products/
        ├── IProductService.cs
        ├── ProductService.cs
        ├── CreateProductRequest.cs
        ├── CreateProductValidator.cs
        └── ProductDto.cs
```
