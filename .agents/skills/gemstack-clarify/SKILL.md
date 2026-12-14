---
name: gemstack-clarify
description: Resuelve ambigüedades y vacíos en spec.md antes de planificar (/clarify).
triggers:
  - model_decision
---

# Gemstack Clarify Skill

Invocado mediante `/clarify` entre `/specify` y `/plan`.

## Propósito
Eliminar suposiciones antes de diseñar arquitectura o escribir código. Un minuto aclarando requisitos evita horas de retrabajo.

## Proceso
1. Lee `specs/current/spec.md` (o la spec activa indicada).
2. Detecta áreas subespecificadas o ambiguas:
   - **Actores y permisos:** ¿Qué roles (`admin`, `tenant`, usuario público) pueden ver, crear, editar o borrar?
   - **Reglas de negocio y límites:** Precios, cantidades, cupones, caducidades, límites de tasa o tamaño.
   - **Casos borde y errores:** ¿Qué pasa si falla un webhook, si el recurso no existe o si hay concurrencia?
   - **Datos y privacidad:** Qué campos son obligatorios, cuáles se exponen al cliente y cuáles nunca.
3. Si no hay ambigüedades críticas, confirma que la spec está lista para `/plan`.
4. Si hay vacíos, formula **máximo 5 preguntas concretas** (con opción recomendada por defecto) y espera respuesta.
5. Al recibir respuestas, integra las decisiones en `specs/current/spec.md` bajo una sección `## Clarifications` antes de pasar a `/plan`.
