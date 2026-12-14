---
name: gemstack-analyze
description: Auditoría de consistencia y checklist entre spec, plan, tasks y constitución antes de codear (/analyze, /checklist).
triggers:
  - model_decision
---

# Gemstack Analyze Skill

Invocado mediante `/analyze` o `/checklist` después de `/tasks` y antes de implementar.

## Propósito
Actuar como compuerta de calidad previa al código (solo lectura), asegurando que `spec.md`, `plan.md`, `tasks.md` y las reglas constitucionales/seguridad estén alineados al 100%.

## Proceso (Solo Lectura)
1. Lee `specs/current/spec.md`, `specs/current/plan.md`, `specs/current/tasks.md`, `.agents/rules/02-gemstack-constitution.md` y `.agents/rules/03-gemstack-security.md` (y `.agents/rules/05-stack-preset.md` si existe).
2. Evalúa los 5 criterios obligatorios:
   - **Cobertura de Requisitos:** Cada requisito y criterio de aceptación en `spec.md` tiene al menos una tarea en `tasks.md`.
   - **Testabilidad:** Cada tarea define cómo se verificará (sin criterios vagos).
   - **Alineación de Seguridad y Constitución:** Ninguna tarea viola `03-gemstack-security.md` (autorización en servidor, IDOR/RLS, precios/cantidades en servidor, sin SQL crudo, sin secretos en cliente).
   - **Consistencia de Contratos:** No hay contradicciones con contratos congelados o decisiones de `plan.md`.
   - **Cero Scope Creep:** No hay tareas huérfanas en `tasks.md` fuera del alcance de `spec.md`.
3. Entrega una **tabla resumen** (`PASS` / `GAP` / `CONFLICT`) indicando archivo y detalle.
4. Si existe algún `GAP` o `CONFLICT`, **detente** y propón el ajuste mínimo en `spec.md`, `plan.md` o `tasks.md` antes de escribir código.
