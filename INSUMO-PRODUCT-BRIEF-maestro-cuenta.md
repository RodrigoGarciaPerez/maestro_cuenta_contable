# Insumo para el Product Brief — Maestro de Cuenta Contable (Plan Único de Cuentas)

> **Qué es este documento:** la **materia prima** que le entregas al agente en la fase de **Discovery** para que construya el Product Brief. No es el brief final (ese lo produce el workflow `bmad-product-brief` / `sa-product-brief`); es el insumo de negocio que el agente, actuando como analista (Mary), va a leer, cuestionar y sintetizar.
>
> **Cómo usarlo:** en Claude Code, pídele crear el Product Brief y apúntalo a este archivo. Responde sus preguntas *en términos de negocio*, no de tecnología (la tecnología llega en Solutioning).
>
> **De dónde sale:** está inspirado en el repo real `business-financiero-segments-service` (Maestro de Segmento y specs de Cuenta/Plan de Cuentas), para que sea un ejercicio análogo pero con lógica financiera propia y distinta.

---

## 1. Contexto de negocio

Siesa Teams ofrece una **suite Financiero** compuesta por microservicios de **maestros contables**: catálogos que clasifican y estructuran la información financiera de las compañías (Segmentos, Centros de Costo, Centros de Operación, Unidades de Negocio, Año Fiscal… y el más central de todos: la **Cuenta Contable**).

La **Cuenta Contable** es el corazón de la contabilidad. Toda transacción financiera (una venta, un pago, una nómina, una depreciación) se registra contra cuentas del **Plan Único de Cuentas (PUC)**. Sin un maestro de cuentas bien estructurado, no hay estados financieros, no hay balance, no hay contabilidad.

En Colombia, el PUC sigue una estructura jerárquica por **dígitos**: Clase (1) → Grupo (2) → Cuenta (4) → Subcuenta (6) → Auxiliar (7+). Cada nivel agrupa al inferior. Ejemplo:
- `1` = **Activo** (clase)
- `11` = **Disponible** (grupo)
- `1105` = **Caja** (cuenta)
- `110505` = **Caja general** (subcuenta)

## 2. El problema

Hoy (planteamiento del ejercicio) no existe un microservicio dedicado a administrar el maestro de cuentas contables con el estándar de arquitectura de la suite (patrón GLOBAL + Override por compañía, jerárquico, multitenant). Las compañías necesitan:

- Un **catálogo global** de cuentas (el PUC estándar), mantenido de forma centralizada.
- Que **cada compañía** pueda **habilitar/inhabilitar** cuentas y ajustar ciertos atributos sin duplicar todo el catálogo (override por compañía).
- Reglas contables **estrictas** aplicadas por el sistema (naturaleza, jerarquía, exigencias) para evitar errores que corrompan la contabilidad.

**Dolor concreto:** sin estas reglas automatizadas, un usuario puede imputar transacciones a una cuenta agrupadora (título), o crear cuentas con naturaleza incorrecta, o dejar cuentas sin las exigencias contables debidas — errores que solo se descubren al cierre, cuando cuesta caro corregir.

## 3. Usuarios y roles

- **Contador / Analista contable:** administra el catálogo de cuentas de su compañía (habilita, inhabilita, consulta el árbol).
- **Administrador financiero corporativo:** mantiene el PUC global (crea/edita cuentas globales que heredan todas las compañías).
- **Sistemas transaccionales (consumidores):** otros servicios que, al registrar asientos, consultan si una cuenta existe, está activa, es imputable (detalle) y qué exigencias tiene.

**Permisos (RBAC, por operación):** `read`, `create`, `update`, `update_global` (para campos globales), `change_status`, `assign` (asignar compañía), `delete`.

## 4. Qué es una Cuenta Contable (definición funcional del maestro)

Una **Cuenta Contable** es un registro del PUC que clasifica un tipo de movimiento financiero. Atributos funcionales clave:

- **Código PUC** — identificador jerárquico por dígitos. Único dentro del plan de cuentas.
- **Nombre** y **descripción**.
- **Título vs Detalle** (`IsTitle`): las cuentas **título** agrupan y **no** admiten transacciones; las cuentas **detalle** (hojas) son **imputables**. Jerarquía de varios niveles (hasta el nivel de auxiliar).
- **Cuenta padre** (`ParentAccount`): self-referencia; solo puede apuntar a una cuenta **título** del mismo plan. Define el árbol.
- **Naturaleza** (`Nature`): **Débito** o **Crédito** — determina cómo suma/resta la cuenta. (Activos y gastos: naturaleza débito; pasivos, patrimonio e ingresos: naturaleza crédito.)
- **Tipo PUC / clasificación** (`AccountType`): a qué elemento del estado financiero pertenece (Activo, Pasivo, Patrimonio, Ingreso, Gasto, Costo, Cuentas de orden).
- **Banderas de exigencia** (qué exige el sistema al transaccionar contra esta cuenta):
  - `RequiereTercero` — obliga a registrar un tercero (cliente/proveedor).
  - `RequiereCentroCosto` — obliga a registrar centro de costo.
  - `RequierePresupuesto` — obliga control presupuestal.
  - `AjustaDiferenciaEnCambio` — si maneja moneda extranjera y revaloriza.
- **Estado** (`IsActive`): activa/inactiva (soft, no se borra si tiene historia).
- **Plan de cuentas** (`AccountPlanID`): a qué plan pertenece (principal o alterno). La unicidad del código es **por plan**.
- **Override por compañía:** el catálogo es global; cada compañía puede sobrescribir campos permitidos (mínimo `IsActive`) sin alterar el global.

## 5. Reglas de negocio propias de finanzas

Estas son el corazón del ejercicio — la "lógica muy propia de financiero". El sistema debe garantizarlas:

1. **Unicidad del código** por plan de cuentas (`(codigo, account_plan_id)` único).
2. **Coherencia jerárquica (título/detalle):**
   - `ParentAccount` solo puede referenciar cuentas **título**.
   - El padre debe pertenecer al **mismo plan de cuentas**.
   - **Sin ciclos:** una cuenta no puede ser su propio ancestro/descendiente.
   - No se puede **degradar** título→detalle si tiene hijos.
   - No se puede **promover** detalle→título si ya tiene transacciones (bloqueo permanente).
3. **Solo cuentas detalle son imputables:** las transacciones se registran únicamente contra cuentas detalle; contra una cuenta título el sistema debe rechazar.
4. **Naturaleza coherente con el tipo:** la naturaleza (débito/crédito) debe ser consistente con la clasificación PUC (regla contable). Ej.: una cuenta de Activo no puede tener naturaleza crédito por defecto. *(Discutir en Discovery si se valida estrictamente o solo se advierte.)*
5. **Coherencia con la cuenta padre:** naturaleza y tipo de la cuenta detalle deben ser consistentes con su cuenta título padre.
6. **Inmutabilidad tras uso:** ciertos campos (plan de cuentas, naturaleza) quedan **bloqueados** una vez la cuenta tiene transacciones registradas.
7. **Soft-inactivación:** inactivar no borra; la cuenta deja de estar disponible para nuevas transacciones pero conserva su historia. Inactivar una cuenta con hijos activos o con movimiento debe advertir impacto.
8. **Patrón GLOBAL + Override por compañía:** cuenta global compartida; override por compañía solo en campos permitidos, con resolución tri-estado (NULL = hereda del global / valor = override).
9. **Concurrencia optimista:** dos usuarios editando la misma cuenta no deben pisarse (control por versión).
10. **Banderas de exigencia efectivas:** si una cuenta marca `RequiereTercero`/`RequiereCentroCosto`/etc., el consumidor transaccional debe poder consultarlo y exigirlo.

## 6. Alcance propuesto (para acotar el ejercicio)

**MVP (lo que sí construimos en el ejercicio):**
- CRUD del maestro de cuenta (crear título/detalle, editar, consultar, inactivar).
- Jerarquía: cuenta padre, árbol jerárquico, validación título/detalle y anti-ciclos.
- Naturaleza y clasificación PUC con validación de coherencia.
- Banderas de exigencia contable.
- Patrón GLOBAL + Override por compañía (habilitar/inhabilitar por compañía).
- Listado paginado con filtros + búsqueda de cuenta padre (LookupField).
- Estados (activa/inactiva) con reglas de inactivación.

**Fuera de alcance (para no desbordar el ejercicio):**
- Registro real de transacciones/asientos contables (solo consultamos exigencias, no contabilizamos).
- Cierre contable / periodos fiscales (es otro maestro).
- Reportes financieros (balance, estado de resultados).
- Migración/carga masiva del PUC completo.
- Integraciones con entes externos (DIAN, NIIF completo).

## 7. Objetivos y criterios de éxito

- Un contador puede crear, organizar (en árbol) y mantener las cuentas de su compañía sin corromper reglas contables.
- El sistema **impide** por diseño los errores contables típicos (imputar a título, ciclos, naturaleza incoherente, editar campos bloqueados tras uso).
- Una compañía puede tener su propia vista del PUC (activar/inactivar cuentas) sin duplicar el catálogo global.
- El maestro es consultable por otros servicios (existe / activa / imputable / exigencias).

**Métricas de éxito (ejemplo para el brief):** 0 transacciones imputadas a cuentas título; 100% de cuentas detalle con naturaleza y tipo coherentes; tiempo de alta de una cuenta < 1 min.

## 8. Restricciones y supuestos técnicos

*(Se detallan en Solutioning; aquí solo el marco que impone la suite.)*
- Stack objetivo de Siesa: **.NET 10 / C# Minimal APIs**, **EF Core 10**, **PostgreSQL**, arquitectura limpia por capas (Domain / Application / Infrastructure / API / Shared), patrón **Result<T>**.
- Patrón **MasterCrud** de Siesa (GLOBAL + Override por compañía, jerárquico) — librerías `Siesa.MasterPattern`, `Siesa.AccessManager`, `Siesa.Events`.
- Multitenancy por headers (`X-Company-Id`).
- Frontend: React + Vite + `siesa-ui-kit`, UI en **español**, componente **LookupField** para la cuenta padre.
- Concurrencia optimista, auditoría (creado/actualizado por), eventos (Dapr pub/sub) para sincronización entre servicios.
- Códigos de error con formato `{PREFIJO}-{VAL|BUS|AUTH|SYS}-NNN` (ej. `ACCNT-BUS-001` para código duplicado).

## 9. Analogía con el repo de referencia

El Maestro de Cuenta Contable es **estructuralmente análogo** al Maestro de Segmento de `business-financiero-segments-service`:

| Concepto | Segmento (existe) | Cuenta Contable (ejercicio) |
|---|---|---|
| Entidad base global | `SegmentEntity` | `AccountEntity` |
| Override por compañía | `segments_overrides` | `accounts_overrides` |
| Jerarquía título/detalle | `IsTitle` + `ParentSegmentID` | `IsTitle` + `ParentAccountID` |
| Árbol desnormalizado | `segment_trees` | `account_trees` (opcional) |
| Dimensión/plan | `SegmentConfiguration` | `AccountPlan` |
| Lógica financiera propia | — | naturaleza D/C, tipo PUC, banderas de exigencia |

> **Ventaja pedagógica:** el aprendiz puede abrir el repo de Segmentos y comparar cómo salió allí lo que nosotros vamos a generar — misma forma, distinta lógica de negocio.

## 10. Glosario financiero mínimo

- **PUC** — Plan Único de Cuentas; catálogo jerárquico estándar de cuentas contables.
- **Cuenta título** — cuenta agrupadora, no imputable.
- **Cuenta detalle / auxiliar** — cuenta hoja, imputable (recibe transacciones).
- **Naturaleza (débito/crédito)** — cómo suma la cuenta en el saldo.
- **Imputar** — registrar una transacción contra una cuenta.
- **Tercero** — cliente/proveedor/empleado asociado a un movimiento.
- **Centro de costo** — unidad a la que se asignan costos/gastos.
- **Override por compañía** — sobrescritura local de un valor global, por compañía.
- **Naturaleza contable coherente** — la regla de que Activo/Gasto son débito y Pasivo/Patrimonio/Ingreso son crédito.

---

### Preguntas abiertas para resolver en Discovery
*(Deja que el agente y el aprendiz las discutan; enriquecen el brief.)*
1. ¿La coherencia naturaleza↔tipo se **valida estrictamente** (rechaza) o solo se **advierte**?
2. ¿Cuántos niveles de jerarquía soportamos explícitamente (¿PUC estándar hasta auxiliar?)?
3. ¿Qué campos, además de `IsActive`, son sobrescribibles por compañía?
4. ¿Manejamos plan principal **y** alterno en el MVP, o solo principal?
5. ¿El maestro necesita el árbol desnormalizado (`account_trees`) desde el MVP o se difiere?
