# Gemstack Security Core (Architecture & Security Gates)

## Propósito
Esta es la Ley de "Seguridad por Diseño". Todo código escrito, planificado o revisado por la IA bajo el marco Gemstack DEBE adherirse a estos principios de blindaje, independientemente del stack tecnológico utilizado. El objetivo es establecer controles sistemáticos y verificables frente a vulnerabilidades comunes (OWASP Top 10) desde el momento de la concepción del código.

## 1. Cero Exposición de Credenciales (Zero Trust Secrets)
- **Regla Estricta:** JAMÁS hardcodees contraseñas, llaves de API, secrets de Webhooks o URIs de bases de datos en el código fuente.
- **Implementación:** Utiliza siempre variables de entorno (`.env`) y asegúrate de que `.env` esté en `.gitignore` y nunca haya sido publicado en el historial de Git.
- **Filtrado Frontend:** Asegúrate de que las variables sensibles nunca se empaqueten ni se envíen al lado del cliente (Navegador/App Móvil). Revisa variables públicas (`NEXT_PUBLIC_`, `VITE_`, `REACT_APP_`) y el bundle: la única clave permitida en el navegador es la que el proveedor marca explícitamente como pública. Limpia los objetos antes de serializarlos.

## 2. Aislamiento de Contexto (Prevención IDOR y Multi-Tenant)
- **Regla Estricta:** Todo query de base de datos o mutación debe verificar la propiedad del recurso. Un Usuario A no puede acceder a los datos del Usuario B.
- **Implementación:** Si el sistema es Multi-Tenant, todas las consultas DEBEN incluir el filtro del contexto (ej. `WHERE tenant_id = X AND user_id = Y`). Jamás confíes en un ID proporcionado en el payload sin validar que pertenece al usuario autenticado.

## 3. Desconfianza Total del Cliente (Server-Side Validation & Mass Assignment)
- **Regla Estricta:** "El frontend es solo una ilusión". Jamás confíes en validaciones, estados, precios o permisos que vengan del cliente.
- **Implementación:** Toda acción destructiva, ruta `/admin`, pago o acceso a datos debe re-validarse en el servidor (Server Actions / APIs) verificando autorización en CADA endpoint, nunca solo ocultando opciones en el menú.
- **Mass Assignment:** En registro o edición de perfil, rechaza o ignora cualquier campo privilegiado enviado por el usuario (`role`, `is_admin`, `plan`, `credits`) mediante una lista blanca explícita (allowlist) de campos permitidos.

## 4. Protección contra Inyecciones (SQLi & XSS)
- **Regla Estricta:** Queda prohibido concatenar strings para formar consultas a bases de datos (incluyendo buscadores, filtros y cláusulas `ORDER BY`).
- **Implementación:** Utiliza siempre ORMs (ej. Prisma, Drizzle) o consultas parametrizadas puras sin SQL crudo. Para evitar XSS, sanitiza o escapa cualquier HTML o texto proveniente de usuarios (nombre, bio, comentarios, mensajes) antes de renderizarlo y evita sinks inseguros (`dangerouslySetInnerHTML`, `innerHTML`, `v-html`).

## 5. Integridad Financiera, Precios y Webhooks Criptográficos
- **Regla Estricta:** Si el sistema procesa pagos, la IA NO debe diseñar tablas para almacenar tarjetas de crédito (PCI-DSS Mindset). Usa tokens delegados a proveedores seguros (Stripe, MercadoPago, etc.).
- **Precios y Cantidades en Servidor:** El precio unitario, descuentos y total deben calcularse siempre en el servidor a partir del ID del producto, nunca desde valores enviados por el navegador. Valida en el servidor que las cantidades sean enteros entre `1` y un máximo razonable antes de calcular totales.
- **Implementación de Webhooks:** Un pedido solo puede pasar a "pagado" tras verificar la firma criptográfica del webhook del proveedor o una consulta autenticada desde el servidor, nunca por una llamada directa desde el navegador.

## 6. Ciclo de Vida de los Datos (Privacidad por Diseño)
- **Regla Estricta:** Diseña con el "Derecho al Olvido" en mente.
- **Implementación:** Almacena contraseñas usando hashes unidireccionales fuertes (ej. `bcrypt`, `argon2`). Sugiere implementaciones de borrado lógico (soft deletes) o retención efímera para datos altamente sensibles.

## 7. Prevención de Condición de Carrera (Race Conditions), Cupones e Idempotencia
- **Regla Estricta:** Toda transacción que afecte saldos, inventarios, cupones de descuento o estados críticos debe ser protegida contra concurrencia maliciosa (ej. doble envío simultáneo desde dos pestañas).
- **Implementación:** Usa bloqueos atómicos de base de datos (pessimistic/optimistic locks), Mutex o transacciones serializables. Limita el uso de cupones por usuario y en total de forma atómica en la BD. Las APIs de pago o creación de recursos deben usar `Idempotency-Keys` para evitar cobros dobles si el cliente reintenta la petición.

## 8. Prevención CSRF y SSRF (Server-Side Request Forgery)
- **Regla Estricta:** Jamás permitas que un input de usuario dicte hacia dónde el servidor hace una petición HTTP, ni confíes en solicitudes sin validación de origen.
- **Implementación:** Aplica tokens Anti-CSRF o cookies `SameSite=Strict`. Para evitar SSRF, si la app debe hacer peticiones a URLs externas (ej. webhooks), valida la URL contra una lista blanca (allowlist) y bloquea resoluciones a IPs locales (`127.0.0.1`, `169.254.169.254`, redes internas).

## 9. Defensa de APIs (Rate Limiting, OTP/Auth Brute-Force y CORS)
- **Regla Estricta:** Ninguna API pública, flujo de login, código de acceso por email/SMS (OTP) o recuperación de contraseña puede existir sin límites de velocidad.
- **Implementación:** Configura Rate Limiting en el servidor (ej. 100 peticiones x minuto por IP/Usuario) y aplica caducidad, límite de intentos y bloqueo temporal en servidor para códigos OTP/login/reset password. Aplica políticas CORS estrictas que rechacen dominios no autorizados (jamás uses `Access-Control-Allow-Origin: *` en APIs autenticadas).

## 10. Audit Trails (Bitácoras Inalterables)
- **Regla Estricta:** Las acciones destructivas (DELETE) o escalamientos de privilegios deben dejar un rastro auditable.
- **Implementación:** Guarda un registro (`AuditLog`) que contenga el `user_id`, la `ip_address`, el `action` y el `timestamp`.

## 11. Hardening de Servidor Web (Security Headers)
- **Regla Estricta:** El servidor no debe filtrar información de su tecnología y debe blindar el navegador del cliente.
- **Implementación:** Desactiva la cabecera `X-Powered-By`. Fuerza siempre HTTPS usando `Strict-Transport-Security (HSTS)`. Implementa `Content-Security-Policy (CSP)` para evitar ejecución de scripts maliciosos de terceros.

## 12. Seguridad en Agentes IA y Chatbots (Prompt Injection & Tool Least Privilege)
- **Regla Estricta:** Si la app expone un chat o agente con IA, los permisos y acciones sensibles deben imponerse en el código del servidor, nunca solo en el system prompt.
- **Implementación:** Valida en el servidor qué usuario autenticado puede acceder a qué datos o invocar herramientas sensibles (descuentos, reembolsos, borrados, cambios de estado), aplica principio de mínimo privilegio y exige confirmación humana explícita para acciones de riesgo.
