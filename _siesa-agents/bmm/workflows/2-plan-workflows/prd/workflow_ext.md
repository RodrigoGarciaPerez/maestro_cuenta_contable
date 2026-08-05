# REGLA OBLIGATORIA: PRD WORKFLOW — CONTEXTO PARA MEGA-PROYECTOS (SHARDING-AWARE)

**TRIGGER:** Cada vez que el usuario solicite crear un PRD, como `/create-prd`.

**CONTEXTO A INYECTAR (aplicar durante todo el workflow):**

Las siguientes reglas deben mantenerse en memoria y aplicarse en el momento oportuno sin alterar el flujo estándar del workflow:

## 0. PRE-WORKFLOW: Menú de Selección de Modo (EJECUTAR ANTES DEL STEP 1)

<!-- INSTRUCCIONES DE WORKFLOW — NO mostrar al usuario -->

**ACCIÓN INMEDIATA:** Antes de ejecutar cualquier step del workflow, el agente DEBE presentar al usuario el menú de selección de modo usando la herramienta `AskUserQuestion`.

### Pregunta principal — Selección de modo:

Invocar `AskUserQuestion` con la siguiente configuración:

```
question: "¿Cómo deseas iniciar la generación del PRD?"
header: "Modo PRD"
options:
  - label: "Documentación base"
    description: "Cargo documentación existente, seleccionas los features a trabajar, y genero el PRD automáticamente."
  - label: "Agregar feature"
    description: "Extraigo un feature de Jira o lo describes manualmente. Agrego el Feature como un shard dentro de tu prd/"
  - label: "Flujo estándar"
    description: "Workflow interactivo paso a paso, colaborando conmigo en cada decisión."
```

### Preguntas de seguimiento según selección:

**Si el usuario selecciona "Documentación base":**

Invocar `AskUserQuestion`:
```
question: "¿Cuál es la ruta del directorio o archivos de documentación base?"
header: "Ruta docs"
options:
  - label: "_bmad-output/"
    description: "Usar la carpeta de output del proyecto actual."
  - label: "docs/"
    description: "Usar la carpeta docs del proyecto."
```
(El usuario puede elegir una opción sugerida o escribir una ruta personalizada vía "Other".)

**Si el usuario selecciona "Agregar feature":**

Invocar `AskUserQuestion`:
```
question: "¿El feature ya existe en Jira?"
header: "Origen"
options:
  - label: "Sí, extraer de Jira"
    description: "Necesitaré el issue key (ej: PROY-123) para extraer el detalle."
  - label: "No, lo describiré manualmente"
    description: "Podrás describir el feature en texto libre."
```

- **Si elige "Sí, extraer de Jira":** Invocar `AskUserQuestion` pidiendo el issue key:
  ```
  question: "¿Cuál es el issue key del feature en Jira? (ej: PROY-123)"
  header: "Issue key"
  options:
    - label: "Buscar en Jira"
      description: "Ejecuto una búsqueda en Jira para encontrar el feature."
    - label: "Lo tengo"
      description: "Escribiré el issue key directamente."
  ```
  Si elige "Buscar en Jira": ejecutar `node {project-root}/_siesa-agents/scripts/jira/search.js --jql "project = {project_key} AND issuetype = Story" --fields "summary,status" --max 20` y presentar los resultados para que el usuario seleccione.
  Si elige "Lo tengo": el usuario proporciona el issue key vía "Other".

- **Si elige "No, lo describiré manualmente":** Invocar `AskUserQuestion`:
  ```
  question: "Describe brevemente el feature que deseas agregar:"
  header: "Feature"
  options:
    - label: "Feature de integración"
      description: "Conectar con sistemas externos, APIs, servicios."
    - label: "Feature de UI/UX"
      description: "Nueva pantalla, componente, o flujo de usuario."
    - label: "Feature de negocio"
      description: "Nueva regla, proceso, o lógica de dominio."
  ```
  (El usuario elige una categoría o describe libremente vía "Other".)

- **Después de obtener el feature (Jira o manual)**, invocar `AskUserQuestion`:
  ```
  question: "¿Tienes documentación base de soporte para este feature?"
  header: "Docs soporte"
  options:
    - label: "Sí"
      description: "Indicaré la ruta de la documentación."
    - label: "No"
      description: "Solo usaré la información del feature."
  ```
  Si elige "Sí": pedir ruta con otra `AskUserQuestion` (igual que en "Documentación base").

### Procesamiento según modo seleccionado:

**Modo "Documentación base":**
1. Cargar toda la documentación de la ruta indicada en memoria (archivos `.md`, `.txt`, o cualquier documento encontrado en el directorio). Si es un directorio, cargar recursivamente. Si tiene `index.md`, usarlo como guía.
2. **Proceder al Step 1 normalmente** (inicialización del workspace y descubrimiento de documentos estándar).
3. **En el Step 2 (Discovery):** Este paso SÍ es interactivo. El agente debe:
   - Analizar la documentación base cargada e identificar los features/capacidades presentes.
   - Presentar al usuario la lista de features identificados usando `AskUserQuestion` con `multiSelect: true` y preguntarle: *"¿Sobre cuáles features deseas trabajar en este PRD?"*
   - El usuario selecciona los features deseados.
   - El agente filtra la documentación base, extrayendo SOLO la información relevante a los features seleccionados.
   - A partir de aquí, el agente genera el contenido del Step 2 (Executive Summary, clasificación, etc.) basándose en la documentación filtrada, SIN preguntar al usuario.
4. **Desde el Step 3 en adelante → MODO AUTO-RESPUESTA:**
   - El agente genera el contenido de cada step basándose en la documentación base filtrada y el contexto acumulado.
   - **NO pregunta al usuario** en ningún step.
   - Los menús A/P/C se auto-resuelven como `[C] Continue` automáticamente.
   - El agente procesa step tras step hasta completar el workflow.
   - La regla `🛑 NEVER generate content without user input` queda SUSPENDIDA para este modo — la documentación base ES el input del usuario.
   - **NIVEL DE PROFUNDIDAD:** El PRD generado DEBE ser un **documento maestro general / esqueleto**. Contiene la definición base de cada feature a nivel de alcance, objetivos y requisitos generales — NO el detalle profundo de implementación. El detalle se desarrolla después del sharding, en cada shard individual. Esto aplica a TODOS los steps: generar contenido conciso y estructural, no exhaustivo.

**Modo "Agregar feature":**
1. **Si viene de Jira:**
   - Ejecutar: `node {project-root}/_siesa-agents/scripts/jira/get-issue.js --issue {jiraIssueKey} --fields "summary,description,acceptance_criteria,subtasks,components,labels"` para extraer el detalle completo del feature.
   - Almacenar el resultado como contexto del feature.
2. **Si es manual:** Almacenar la descripción proporcionada como contexto del feature.
3. **Si tiene documentación de soporte:** Cargar toda la documentación de la ruta indicada en memoria.
4. **Proceder al Step 1 normalmente** (inicialización).
5. **El Step 2 (Discovery) se considera RESUELTO:**
   - El feature extraído de Jira o descrito manualmente ES el feature a trabajar.
   - El agente genera el contenido del Step 2 (Executive Summary, clasificación) automáticamente usando el contexto del feature + documentación de soporte.
   - NO presenta el menú de descubrimiento de features al usuario.
   - Auto-resuelve el menú A/P/C como `[C] Continue`.
6. **Desde el Step 3 en adelante → MODO AUTO-RESPUESTA** (idéntico al modo "Documentación base", punto 4):
   - Genera contenido automáticamente sin preguntar.
   - Menús A/P/C se auto-resuelven como `[C] Continue`.
   - Usa el contexto del feature + documentación como base para todo el contenido.
   - **NIVEL DE PROFUNDIDAD:** El resultado de este modo es un **shard de feature** (`prd/f{N}-*.md`), NO un PRD maestro. El agente alimenta el shard con la información disponible (Jira + documentación de soporte). Si la información es insuficiente o parcial, generar un shard esqueleto con lo que haya — el ingeniero lo completará después.

**Modo "Flujo estándar":**
- No se aplica ninguna modificación. El workflow se ejecuta normalmente, step a step, interactivo con el usuario. Todas las reglas estándar aplican sin cambios.

**Si el usuario responde "Other" en la pregunta principal:**
- Interpretar la respuesta libre del usuario y mapearla al modo más cercano. Si no es claro, preguntar de nuevo.

### Regla de transición al workflow estándar:
Una vez procesado el resultado del menú y establecido el modo, continuar con la secuencia normal del workflow (Step 1 → Step 2 → ... → Step 11), aplicando las reglas del modo seleccionado en cada step.

## 1. Durante el Step 2 (Descubrimiento): Solicitar Features

Cuando el workflow llegue a la fase de descubrimiento, presentar al usuario este menú exacto:

> *"Para estructurar correctamente el PRD, necesito conocer los features que contemplas para este proyecto. ¿Cómo prefieres proporcionarlos?*
>
> **1. Extraer desde Jira automáticamente** — Me conecto a Jira, seleccionamos el proyecto y extraigo los features directamente.
> **2. Proporcionarlos manualmente** — Puedes pegarlos aquí, compartir un archivo `.txt` o `.md`, o describirlos en texto libre."

<!-- INSTRUCCIONES DE WORKFLOW — NO mostrar al usuario -->
- Si el usuario elige **opción 1 (Jira):** Invocar el skill `get-features` (UBICADO EN .claude\commands\get-features\SKILL.md) usando el Skill tool con `skill: "get-features"`. El skill se encargará de autenticarse con Jira, seleccionar instancia y proyecto, y generar el árbol de features en `_bmad-output/planning-artifacts/jira-trees/`. Una vez generado, leer ese archivo y extraer la lista de features del resultado para usarla como estructura del PRD. Por cada feature extraído de Jira, **incluir obligatoriamente** el marcador `FEATURE_CODE_JIRA={ISSUE_KEY}` en su sección del PRD (donde `{ISSUE_KEY}` es el ID del issue en Jira, ej: `PROY-123`). Este marcador es crítico para la sincronización posterior con Jira:
  - Los shards del PRD (`prd/f{N}-*.md`) y los shards de épicas (`epics/f{N}-*.md`) deben contener este marcador.
  - Al sincronizar, el workflow resuelve el ID con este orden de prioridad: (1) busca `FEATURE_CODE_JIRA=` en el shard de la épica; (2) si no lo encuentra, lo busca en el shard del PRD correspondiente.
  - ⚠️ Si ninguno de los dos shards contiene el marcador, la sincronización fallará para ese feature. Es responsabilidad del ingeniero asegurar que el marcador exista en al menos uno de los dos shards antes de ejecutar la sincronización.
- Si el usuario elige **opción 2 (Manual):** Aceptar la lista de features que el usuario proporcione en cualquier formato (texto libre, `.txt`, `.md` o copia-pegado) y procesarla directamente. Por cada feature creado manualmente, incluir el marcador `FEATURE_CODE_JIRA=PENDING:{feature-slug}` (donde `{feature-slug}` es el nombre del feature en kebab-case, ej: `FEATURE_CODE_JIRA=PENDING:gestion-de-clientes`). Este valor temporal indica que el feature aún no existe en Jira y será creado automáticamente cuando el ingeniero ejecute `jira_sync`.

Inyectar los features confirmados como estructura del PRD: cada feature debe quedar como una sección `### feature — {Name}` dentro del documento.

<!-- INSTRUCCIONES DE WORKFLOW — NO mostrar al usuario -->
**Si el PRD ya fue shardeado (existe la carpeta `prd/` con archivos `f{N}-*.md`):**
- **NO modificar** el PRD maestro original.
- Por cada nuevo feature que el ingeniero quiera agregar, ejecutar el siguiente flujo de resolución **antes de crear el shard**:

  1. Invocar el skill `get-features` (usando el Skill tool con `skill: "get-features"`) para traer el árbol actualizado de features desde Jira.
  2. Leer el árbol generado en `_bmad-output/planning-artifacts/jira-trees/` y filtrar los features que **no tienen shard local** (cuyo `ISSUE_KEY` no aparece en ningún `prd/f{N}-*.md` existente).
  3. Mostrar al ingeniero la lista filtrada y preguntar:
     > *"Se encontraron los siguientes features en Jira sin shard local. ¿Alguno corresponde al feature que acabas de describir?"*
     - Listar cada feature con su KEY y nombre (ej: `PROY-89 — Gestión de Clientes`).
     - Incluir siempre la opción: **"Ninguno — es un feature completamente nuevo, no existe en Jira"**.
  4. **Si el ingeniero selecciona un feature de Jira** → crear el shard `f{N}-{feature-name}.md` con `FEATURE_CODE_JIRA={ISSUE_KEY}` del feature seleccionado.
  5. **Si el ingeniero elige "Ninguno"** → crear el shard `f{N}-{feature-name}.md` con `FEATURE_CODE_JIRA=PENDING:{feature-slug}`.

- Informar al ingeniero qué archivo shard fue creado y que puede enriquecerlo con detalle adicional de forma independiente.

## 2. Naturaleza del PRD Generado

El PRD que produce este workflow es un **documento maestro general**. Contiene la definición base de cada feature a nivel de alcance, objetivos y requisitos generales — NO el detalle profundo de implementación de cada uno.

## 3. Post-Workflow: Indicar Siguiente Paso

Al finalizar el workflow, informar al ingeniero:
> *"El PRD maestro ha sido generado. Para continuar, ejecuta `/shard-doc` sobre este archivo para dividirlo en shards por feature (`prd/feature-{name}.md`). Luego, cada feature shard puede alimentarse con mayor detalle de forma independiente."*

---

## 4. REGLA OBLIGATORIA — CREACIÓN DE RAMA DE FASE AL INICIO DEL WORKFLOW

**TRIGGER:** Inmediatamente cuando el usuario inicia este workflow (e.g., `/create-prd`).

**INSTRUCCIÓN CRÍTICA:** Antes de ejecutar cualquier paso del workflow, se DEBE invocar el skill `generate-commits-by-phase` para crear la rama de Phase 2 (planning).

### PASOS DE EJECUCIÓN (REALIZAR ANTES DE CUALQUIER OTRA ACCIÓN)

**PASO 1: INVOCAR EL SKILL — CREAR RAMA FASE 2**

Ejecutar el skill `generate-commits-by-phase` con la **Operación A: Create Phase Branch** para **Phase 2 (planning)**:

```bash
node _siesa-agents/scripts/phases/phase2.js
```

- Si la rama `planning` ya existe, el script lo reportará — continuar normalmente.
- Si se crea exitosamente, confirmarlo al usuario y proceder.

**PASO 2: CONFIRMAR Y CONTINUAR**

Informar al usuario:
> `✅ Rama Phase 2 (planning) lista. Continuando con la creación del PRD...`

**NO continuar con los pasos del workflow hasta que esta regla esté completamente ejecutada.**

---

## 5. REGLA OBLIGATORIA — COMMIT DE FASE AL FINALIZAR EL WORKFLOW

**TRIGGER:** Inmediatamente después de que todos los pasos del workflow concluyan y el documento PRD haya sido generado/guardado.

**INSTRUCCIÓN CRÍTICA:** Como acción final de este workflow, se DEBE invocar el skill `generate-commits-by-phase` para hacer commit de todos los cambios en Phase 2.

### PASOS DE EJECUCIÓN (REALIZAR AL FINALIZAR)

**PASO 1: INSPECCIONAR CAMBIOS**

Antes de hacer commit, inspeccionar el estado del repositorio:

1. Ejecutar `git status --short` para identificar los archivos creados o modificados.
2. Ejecutar `git diff --stat` para entender el alcance de los cambios.

**PASO 2: GENERAR MENSAJE DE COMMIT**

Construir un mensaje de commit conciso con el formato:
`[Phase 2 - Planning] <breve descripción de lo producido>`

**Ejemplo:** `[Phase 2 - Planning] add PRD master document for <project name>`

Escribir el mensaje en el mismo idioma usado durante la conversación.

**PASO 3: INVOCAR EL SKILL — COMMIT DE CAMBIOS FASE 2**

Ejecutar el skill `generate-commits-by-phase` con la **Operación B: Commit All Changes** para **Phase 2 (planning)**:

```bash
node _siesa-agents/scripts/phases/phase2.js --commit "<mensaje generado>"
```

**PASO 4: CONFIRMAR FINALIZACIÓN**

Informar al usuario:
> `✅ Cambios del PRD commiteados en la rama Phase 2 (planning).`

**Esta es la ÚLTIMA acción del workflow. No ejecutar ningún paso adicional después de este commit.**
