---
name: gemstack-cso
description: Auditoría de seguridad del código (Chief Security Officer).
triggers:
  - model_decision
---

# Gemstack CSO Skill

Invocado mediante `/cso` o sus subcomandos:
- `/security-audit`: Auditoría completa en 4 fases (checklist AppSec + DevSec).
- `/security-idor`: Control de acceso (IDOR, `/admin` y RLS).
- `/security-api`: CORS, Auth, Rate Limiting, Mass Assignment y CSRF/SSRF.
- `/security-deps`: Dependencias vulnerables (`npm audit` / Trivy).
- `/security-uploads`: Magic bytes, tamaño y ejecución de subidas.
- `/security-sql`: Inyección SQL, consultas parametrizadas / ORM.
- `/security-sessions`: Tokens, HttpOnly cookies, caducidad y brute-force OTP/login.
- `/security-webhooks`: Validación criptográfica de firmas y pagos.
- `/security-headers`: XSS, CSP, HSTS.

## Reglas de Seguridad Operativa (Solo Lectura hasta Fase 3)
Durante la auditoría (Fases 1 a 3):
- Trabaja **exclusivamente sobre el código fuente, configuración local e historial de Git**.
- **NO** ejecutes la aplicación, **NO** hagas peticiones a ningún servicio, **NO** uses datos reales y **NO** generes ni ejecutes pruebas de explotación.
- **NO** modifiques ningún archivo antes de recibir aprobación explícita del usuario en la Fase 3.
- Si encuentras una posible credencial o secreto, indica su ubicación **sin imprimir jamás su valor**.

---

## FASE 1 · Entiende el Proyecto
Antes de auditar, resume en **5 a 8 líneas**:
- Stack principal y dónde vive el backend (o si todo ocurre en el navegador).
- Base de datos y mecanismo de login/sesión.
- Si existen pagos, subida de archivos, cupones/precios o chat/agentes con IA.
- Qué puntos del checklist no aplican a este proyecto.

---

## FASE 2 · Checklist de Auditoría (AppSec + DevSec)
Lee y aplica `.agents/rules/03-gemstack-security.md` y `.agents/rules/04-gemstack-infrastructure.md`.
Para cada punto aplicable reporta: **Estado** (`VULNERABLE` / `OK` / `NO APLICA` / `NO LO SÉ`), **archivo y línea**, si es **Confirmado** (leído en código) o **Sospecha**, **impacto en una frase sin tecnicismos** y **arreglo mínimo**:

1. **`/admin` y rutas privilegiadas:** ¿las rutas/APIs comprueban en el **servidor** que el usuario es admin o solo se ocultan en el menú?
2. **IDs en la URL / IDOR y RLS:** ¿cada ruta valida en el servidor que el usuario de sesión puede leer/editar ese recurso? En Supabase, ¿las tablas expuestas tienen RLS ajustado por operación?
3. **Claves en el navegador:** busca API keys, tokens o secretos en frontend, variables públicas (`NEXT_PUBLIC_`, `VITE_`, `REACT_APP_`) o bundle.
4. **Precio editable:** ¿precio, total o descuentos vienen del navegador en lugar de calcularse en el servidor por ID de producto?
5. **Cantidades inválidas:** ¿el servidor rechaza cantidades negativas, cero o absurdas (enteros `>= 1` y máximo razonable) antes de calcular el total?
6. **Pagos falsos y Webhooks:** ¿puede marcarse un pedido como pagado desde el navegador sin webhook firmado/verificado o consulta autenticada en servidor?
7. **Cupones repetidos / Race Conditions:** ¿puede usarse un cupón varias veces o en paralelo desde dos pestañas sin límite por usuario/total y bloqueo atómico en BD?
8. **Mass Assignment en registro/perfil:** ¿registro o edición de perfil aceptan `role`, `is_admin`, `plan` o `credits` del cliente sin allowlist de campos?
9. **Brute-force en códigos/login:** ¿login, OTP por email/SMS o recuperación de contraseña tienen caducidad, límite de intentos y bloqueo temporal en servidor?
10. **Prompt Injection (IA):** si hay chat/agente IA, ¿el servidor impone permisos mínimos en código (nunca solo en el prompt) y pide confirmación humana para descuentos, reembolsos o acciones de riesgo?
11. **XSS:** ¿texto de usuario (nombre, bio, comentarios, mensajes) se renderiza como HTML sin escapar (`dangerouslySetInnerHTML`, `innerHTML`, `v-html`)?
12. **Subida de archivos:** ¿el servidor valida extensión permitida, tipo real (magic bytes), tamaño máximo, renombra el archivo y lo guarda fuera de rutas ejecutables?
13. **`.env` y secretos en Git:** revisa `.gitignore` y **todo el historial de Git** buscando `.env`, claves o contraseñas (usa `gitleaks` si está disponible; nunca muestres el valor; si se publicó, indica rotación obligatoria).
14. **Inyección SQL:** ¿alguna consulta (buscadores, filtros, `ORDER BY`) concatena texto del usuario en lugar de usar ORM o parámetros?
15. **Infraestructura, CSRF/SSRF, CORS y Headers (DevSec):** revisa políticas CORS (`*` en APIs privadas), Rate Limiting, CSRF/SSRF, Security Headers (`CSP`, `HSTS`, `X-Powered-By`) y configuración de `Dockerfile`/CI/CD (ejecuta análisis estático como Trivy si está disponible, sin levantar la app).

---

## FASE 3 · Informe y Parada Obligatoria
1. Presenta una **tabla resumen** con los puntos revisados y su estado (`Critical`, `High`, `Medium`, `Low`, `Informational`).
2. Lista debajo los **VULNERABLES** ordenados de más grave a menos grave, marcando claramente **Confirmado** vs. **Sospecha**.
3. Guarda el reporte en `docs/security/latest-security-audit.md` con estado por ítem (`Needs approval` / `Manual review required` / `Fixed` / `Not applicable`).
4. **DETENTE y espera el OK del usuario.** No edites ningún archivo todavía.

---

## Auditorías Complementarias Recomendadas (Trivy + Gitleaks + Semgrep + ECC)
La seguridad es #1. Gemstack CSO no reemplaza ni empaqueta herramientas externas pesadas, pero **va de la mano** con:
- **Trivy (`aquasecurity/trivy`):** Para vulnerabilidades en dependencias, secretos y Dockerfiles/IaC (guardando `.gemstack/security-report.json`).
- **Gitleaks (`gitleaks/gitleaks`):** Para escaneo profundo de secretos en todo el historial de Git y commits (`gitleaks detect --source . --no-banner`).
- **Semgrep (`semgrep/semgrep`):** Para análisis estático (SAST) determinista basado en AST (`semgrep scan --config auto`).
- **ECC (`github.com/affaan-m/ecc`):** Ejecuta sus habilidades/agentes complementarios (`security-reviewer`, `production-audit`, `verification-loop`) como segunda opinión independiente.

Antes de dar por cerrada una auditoría o deploy:
1. Verifica si existen actualizaciones locales de **Trivy**, **Gitleaks**, **Semgrep** y **ECC** (ej. actualizar binario/DB o `git pull` / actualizar plugin si está instalado en local).
2. Comprueba si ya se corrieron estas auditorías en el proyecto; si falta alguna o el reporte tiene más de 7 días, **avisa explícitamente al usuario** y promueve ejecutarlas.

### Pentesting Dinámico Opcional (DAST: Strix o Shannon)
- **Strix** o **Shannon** (elegir uno, no ambos) **NO** forman parte de las Fases 1–3 de solo lectura.
- Solo deben ejecutarse **bajo demanda explícita del usuario**, contra un entorno aislado (**staging/sandbox**, nunca producción) y tras aprobar el riesgo de pruebas activas de explotación.

---

## FASE 4 · Arreglos Mínimos (Solo con OK explícito)
Arregla los fallos **de uno en uno**, empezando por el más grave:
1. Muestra el cambio propuesto antes de aplicarlo y explica qué hace en una frase.
2. Aplica el **arreglo más pequeño posible**, sin rehacer partes que funcionan.
3. Si el proyecto tiene tests, añade o actualiza un **test unitario** del control corregido con datos ficticios.
4. Si un arreglo requiere acción humana externa (rotar una clave, activar RLS en Supabase, configurar webhook en Stripe), documéntalo como **tarea manual con pasos claros**.
5. Al finalizar, entrega el resumen de: **arreglado**, **pendiente** y **tareas manuales para el usuario**.
