# Sonar Rules — Reglas transversales de calidad y seguridad

> Reglas obligatorias para cualquier agente de IA (Claude Code, Cursor, Copilot, etc.) que genere o modifique código en cualquier proyecto SIESA.
> Basado en hallazgos reales de SonarQube y prácticas de seguridad para .NET / C#.
>
> **Stack y versiones:** la fuente de verdad es `_siesa-agents/resources/architecture/` (.NET 10, PostgreSQL 18+, EF Core 10, xUnit, etc.). NO uses frameworks, motores de BD ni versiones distintas a los definidos allí.
>
> **Antes de generar código, lee este archivo completo.**
> **Antes de hacer commit, valida el checklist final.**

---

## 1. Reglas críticas de seguridad (NUNCA violar)

### 1.1 Secretos y credenciales

**Prohibido absolutamente:**
- Hardcodear passwords, API keys, connection strings con credenciales, encryption keys, tokens, certificados.
- Subir `appsettings.json` o cualquier archivo con valores sensibles reales.
- Dejar credenciales en comentarios, ejemplos o tests.

**Cómo hacerlo bien:**

```jsonc
// appsettings.json — SOLO placeholders o valores no sensibles
{
  "DATABASE_PROVIDER": "postgres",
  "DATABASE_URL": "",          // ← se inyecta en runtime
  "ENCRYPTION_KEY": "",        // ← se inyecta en runtime
  "API_PORT": 3005
}
```

```bash
# Variables de entorno (producción / staging) — PostgreSQL / Npgsql
export DATABASE_URL="Host=...;Port=5432;Database=...;Username=...;Password=...;"
export ENCRYPTION_KEY="..."
```

```bash
# User Secrets (desarrollo local)
dotnet user-secrets init
dotnet user-secrets set "DATABASE_URL" "Host=localhost;Port=5432;Database=...;Username=...;Password=...;"
dotnet user-secrets set "ENCRYPTION_KEY" "..."
```

**En producción:** Azure Key Vault, AWS Secrets Manager, o GCP Secret Manager (si el proyecto ya usa GCP, **preferir Secret Manager de GCP**).

**Si encuentras un secreto hardcodeado:** no solo lo muevas — **márcalo como comprometido** y avisa al humano para rotarlo. Una vez en Git, asume que está filtrado.

---

### 1.2 Regex siempre con timeout

Toda expresión regular **debe** especificar `matchTimeout` para prevenir ReDoS (Regular Expression Denial of Service).

```csharp
// ❌ MAL — vulnerable a ReDoS
private static readonly Regex IdFormatoPattern =
    new(@"^[A-Za-z0-9_]{1,40}$", RegexOptions.Compiled);

// ✅ BIEN — con timeout explícito
private static readonly Regex IdFormatoPattern =
    new(@"^[A-Za-z0-9_]{1,40}$", RegexOptions.Compiled, TimeSpan.FromSeconds(2));
```

**Aplica a:**
- `Regex` estáticos `readonly`
- `Regex` instanciados ad-hoc
- `Regex.IsMatch()`, `Regex.Match()`, `Regex.Replace()` estáticos → preferir instancias con timeout

**Timeout recomendado:** entre `100ms` (validaciones rápidas) y `2s` (parsing complejo). Nunca `Timeout.InfiniteTimeSpan`.

---

### 1.3 HTTPS y configuración CORS

**HTTP solo en `localhost` o `127.0.0.1` para desarrollo.** Cualquier otro origen → HTTPS.

```csharp
// ❌ MAL — http://app-dev.example.com:3000 es un dominio público con HTTP
var defaultOrigins = new[]
{
    "http://localhost:5173",              // ok, es localhost
    "http://app-dev.example.com:3000"     // ← NO, debe ser https
};

// ✅ BIEN
var defaultOrigins = new[]
{
    "http://localhost:5173",
    "https://app-dev.example.com:3000"
};
```

**CORS — reglas:**
- Nunca `AllowAnyOrigin()` en producción.
- Lista explícita de orígenes, idealmente leída de configuración.
- No combinar `AllowAnyOrigin()` con `AllowCredentials()` (es invalido y peligroso).
- `AllowAnyHeader()` y `AllowAnyMethod()` aceptables solo si el conjunto de orígenes está restringido.

---

### 1.4 Configuración del archivo `appsettings.json`

Solo valores **no sensibles**:
- ✅ Puertos, hostnames públicos, feature flags, niveles de log, nombres de bucket
- ❌ Passwords, connection strings con credenciales, encryption keys, JWT secrets, API tokens

Si un valor sensible necesita un default visible, usa cadena vacía `""` o un placeholder claro como `"__SET_IN_ENV__"`, **nunca un valor real ni de ejemplo creíble**.

---

## 2. Reglas para contenedores (Docker)

### 2.1 Nunca correr como root

```dockerfile
# ❌ MAL — implícitamente root
FROM mcr.microsoft.com/dotnet/aspnet:10.0
COPY --from=build /app/publish .
ENTRYPOINT ["dotnet", "MyApp.API.dll"]

# ✅ BIEN — usuario no privilegiado
FROM mcr.microsoft.com/dotnet/aspnet:10.0
RUN groupadd -r app && useradd -r -g app -u 1001 app
WORKDIR /app
COPY --from=build --chown=app:app /app/publish .
USER app
ENTRYPOINT ["dotnet", "MyApp.API.dll"]
```

### 2.2 Otras reglas Docker

- Tags específicos en `FROM`, nunca `:latest`.
- Multi-stage build para no incluir SDK en la imagen final.
- `.dockerignore` actualizado (excluir `bin/`, `obj/`, `.git/`, `appsettings.Development.json`, secretos).
- `COPY` específico, evitar `COPY . .` sin `.dockerignore`.
- `HEALTHCHECK` definido.

---

## 3. Reglas de código C# / .NET

### 3.1 Manejo de excepciones

```csharp
// ❌ MAL
try { ... } catch (Exception ex) { _logger.LogError(ex.Message); }

// ✅ BIEN — capturar específico, loguear con contexto, re-lanzar o convertir
try { ... }
catch (NpgsqlException ex)
{
    _logger.LogError(ex, "Failed to query {Entity} with id {Id}", entityName, id);
    throw;
}
```

- Capturar excepciones específicas, no `Exception` genérico (salvo en handlers globales).
- Loguear con structured logging (`LogError(ex, "msg {Param}", value)`), no concatenar.
- No tragar excepciones silenciosamente.
- **No uses excepciones para flujos de negocio esperados** → usa el **Result Pattern** (`Result<T>`) definido en la arquitectura. Las excepciones son solo para errores inesperados / de infraestructura.

### 3.2 Async / await

- Usar `async`/`await` en cualquier I/O (BD, HTTP, archivos).
- `ConfigureAwait(false)` en bibliotecas reutilizables (no en endpoints ASP.NET Core).
- No mezclar `.Result` ni `.Wait()` con `async` (deadlocks).
- `CancellationToken` propagado desde el endpoint hasta el repositorio.

### 3.3 Nullability y disposable

- `<Nullable>enable</Nullable>` en el `.csproj`, respetar las anotaciones.
- `using` / `await using` para todo lo que implementa `IDisposable` / `IAsyncDisposable`.
- `sealed class` por defecto si no se necesita herencia.

### 3.4 Code smells frecuentes

- Métodos > 50 líneas → refactorizar.
- Complejidad ciclomática > 10 → separar.
- Magic numbers / strings → constantes o enums.
- TODO / FIXME sin issue asociado → prohibido. Si va, debe incluir referencia (`TODO(JIRA-123): ...`).
- Código comentado → eliminar, no comentar (para eso está Git).

---

## 4. Testing — cobertura ≥ 80% en código nuevo

Toda funcionalidad nueva debe incluir tests **en el mismo PR**. No "lo agrego después". **TDD es obligatorio**: escribe los tests antes del código de producción.

**Mínimo esperado por tipo:**

| Tipo de código | Tests requeridos |
|---|---|
| Validators (FluentValidation) | Happy path + cada regla de validación |
| Endpoints (Minimal API) | 200 OK, 400 validación, 401/403 si aplica, 404, 500 mockeado |
| Handlers (MediatR / similar) | Happy path + cada rama de negocio + manejo de excepciones |
| Servicios con dependencias externas | Mock de la dependencia, verificar contrato |
| Regex / parsers | Casos válidos + casos inválidos + casos borde (vacío, max length) |

Frameworks de testing (definidos en la arquitectura corporativa, NO usar otros):
- **Unit tests:** xUnit + EF Core InMemory.
- **Integration tests:** xUnit + Testcontainers.PostgreSql (base de datos real en contenedor).

Si necesitas introducir un framework adicional, primero valida contra `_siesa-agents/resources/architecture/` y justifícalo.

---

## 5. Reglas específicas para agentes de IA

### 5.1 Antes de generar código

1. Lee este archivo completo.
2. Revisa las reglas relevantes al tipo de cambio que vas a hacer.
3. Si vas a tocar configuración, secretos, Regex, Docker o CORS → relee la sección correspondiente.

### 5.2 Durante la generación

- **Si necesitas un secreto:** genera el código que lo lee de configuración / env y **explícale al humano** dónde debe definirlo. Nunca pongas un valor real ni "de ejemplo".
- **Si generas Regex:** incluye `TimeSpan.FromSeconds(N)` siempre.
- **Si generas Dockerfile:** incluye `USER` no-root.
- **Si generas CORS:** lee orígenes de configuración.
- **Si generas un endpoint o handler:** genera también su test en el mismo turno.

### 5.3 Antes de declarar el cambio terminado

Ejecuta este self-check mentalmente:

- [ ] ¿Hay algún string que parezca una credencial real?
- [ ] ¿Todas las `Regex` tienen `TimeSpan` como tercer/cuarto argumento?
- [ ] ¿Algún `catch (Exception ex)` sin re-lanzar ni contexto?
- [ ] ¿Tests nuevos para todo el código nuevo?
- [ ] ¿`appsettings.json` modificado contiene solo valores no sensibles?
- [ ] ¿Si toqué Dockerfile, sigue corriendo con `USER` no-root?
- [ ] ¿Si toqué CORS, los orígenes son `https://` excepto `localhost`?

Si alguna respuesta es "no" o "no sé", **vuelve atrás y corrige antes de entregar**.

---

## 6. Checklist final antes de commit

```
[ ] dotnet build sin warnings nuevos
[ ] dotnet test pasa al 100%
[ ] Cobertura de líneas nuevas ≥ 80%
[ ] Sin secretos en el diff (revisar con: git diff --staged | grep -iE 'password|secret|key|token')
[ ] sonar-scanner local sin issues nuevos de severidad >= Major
[ ] Pre-commit hooks ejecutados (gitleaks, dotnet format)
```

---

## 7. Cuando SonarQube falla un Quality Gate

Si una corrida marca este archivo como insuficiente (apareció un patrón nuevo no cubierto aquí):

1. **No solo arregles el hallazgo** — agrega la regla a este archivo.
2. Si es una categoría nueva, abrir sección con ejemplo `❌ MAL` / `✅ BIEN`.
3. Commit del fix + commit del update de reglas en el mismo PR.

Así el siguiente código generado por IA no repetirá el patrón.

---

**Origen:** consolidado a partir de hallazgos reales de análisis de SonarQube en proyectos SIESA (security hotspots, cobertura insuficiente, credenciales hardcodeadas). Mantener vivo según la sección 7.
