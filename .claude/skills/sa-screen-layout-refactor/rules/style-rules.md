# Reglas complementarias de estilo — VINCULANTES

Estas reglas aplican a **todo** el código que la skill genere o modifique, sin
excepción y sin necesidad de que el usuario las repita. Se leen al inicio de
cada ejecución, junto con cualquier otro archivo que exista en este directorio
`rules/` (todo archivo aquí es igualmente vinculante; agregar una regla nueva
es soltar un `.md` aquí).

Cuando una regla de este archivo choque con lo que dibuja un mockup o con lo
que dice una spec en valores absolutos, **la regla gana**: se convierte el
valor, nunca se copia.

---

## R1 — Colores: nunca hexadecimales hardcodeados

- Prohibido escribir colores en hexadecimal, `rgb()`, `hsl()` o nombres CSS
  (`#889911`, `rgb(14 121 253)`, `red`) en JSX, CSS o valores arbitrarios de
  Tailwind (`bg-[#0e79fd]` está prohibido igual que `style="color:#0e79fd"`).
- Todo color se consume desde una **variable CSS del sistema de diseño**
  (`--color-primary`, `--color-border`, `--color-muted-foreground`, …).
- En este codebase las variables viven en el `@theme` de
  `apps/Frontend/src/index.css` (Tailwind v4), y se consumen por su clase
  utilitaria derivada: `bg-primary`, `text-muted-foreground`, `border-border`,
  `bg-card`. Esa clase ES la variable — no hay paso manual de `var()`.
- Si el color que pide el diseño no existe como variable, **no se inventa ni
  se aproxima con un hex**: se reporta como brecha del sistema de diseño
  (⚠️ en el reporte) y se usa la variable semántica más cercana ya definida.

```tsx
// ❌ Prohibido
<span className="text-[#64748b] bg-[#f8fafc]">…</span>
<div style={{ borderColor: '#e2e8f0' }}>…</div>

// ✅ Correcto
<span className="text-muted-foreground bg-muted">…</span>
<div className="border-border">…</div>
```

## R2 — Unidades: rem, nunca px

- Prohibidos los valores fijos en píxeles en clases arbitrarias, CSS y props
  de estilo. Toda medida se expresa en **rem**, asumiendo `1rem = 16px`.
- Conversión: `px ÷ 16 = rem`. Ejemplos: `44px → 2.75rem`, `24px → 1.5rem`,
  `12px → 0.75rem`, `2px → 0.125rem`.
- La escala estándar de Tailwind ya emite rem — `p-4` (1rem), `w-48` (12rem),
  `text-sm` (0.875rem) — así que la regla en la práctica es: **usa la escala
  de Tailwind primero**; si no alcanza, valor arbitrario en rem
  (`w-[2.75rem]`), jamás en px (`w-[44px]`).
- Excepción única: propiedades donde el px es semánticamente correcto e
  independiente de la tipografía (`border` de 1px vía `border`,
  `outline-offset` de hairlines). Ante la duda, rem.

```tsx
// ❌ Prohibido
<div className="w-[240px] gap-[16px] text-[13px]">…</div>

// ✅ Correcto
<div className="w-60 gap-4 text-[0.8125rem]">…</div>
```

## R3 — Escalabilidad: todo cuelga del font-size raíz

- El diseño completo debe escalar modificando únicamente el `font-size`
  global del documento. Esa es la razón de R2: un layout en rem escala solo;
  un layout en px queda congelado.
- No fijar `font-size` en `html`/`:root` desde código de pantalla, ni usar
  unidades que rompan la cadena (px en tipografía, alturas de línea
  absolutas).
- Al componer con el ui-kit esto sale gratis (el kit ya respeta el root); la
  regla protege los wrappers estructurales y valores arbitrarios que la skill
  escriba.

## R4 — Sin estilos inline: solo clases de Tailwind

- Prohibido el atributo `style` (`style="…"` / `style={{ … }}`) en el código
  generado. Todo estilo se expresa con clases de Tailwind.
- Si un estilo llega inline (de un mockup, de código existente que se está
  homologando), se **traduce** a su clase Tailwind equivalente en el mismo
  cambio.
- Excepción única y justificada en comentario: valores imposibles de expresar
  como clase porque son datos en runtime (p. ej. `gridTemplateColumns`
  calculado sobre N columnas dinámicas, posiciones medidas). Debe quedar
  comentado por qué, y el valor sigue obedeciendo R1/R2 (variables y rem).

```tsx
// ❌ Prohibido
<div style={{ display: 'flex', gap: '16px', color: '#0e79fd' }}>…</div>

// ✅ Correcto
<div className="flex gap-4 text-primary">…</div>
```

## R5 — Consistencia con UX: convertir, no copiar

- Cuando una spec de UX, un mockup o un diseño entregue valores en px o
  colores absolutos, se convierten **automáticamente** al entrar al código:
  px → rem (R2), hex → variable del sistema (R1), inline → Tailwind (R4).
- La conversión respeta las **proporciones** del diseño original: un espaciado
  del doble en el mockup sigue siendo el doble en rem; no se "redondea" a ojo
  a un token que cambie la relación visual.
- El resultado se declara en el reporte cuando la conversión no fue 1:1 (p.
  ej. un px sin token exacto que se resolvió al paso más cercano de la escala).

---

**Entrega siempre código limpio, consistente y alineado con estas reglas.**
Un diff que las viole no se reporta como ✅ Done: la verificación del Step 5
de la skill incluye greps que las hacen cumplir.
