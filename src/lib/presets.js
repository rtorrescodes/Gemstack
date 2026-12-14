const fs = require('node:fs');
const path = require('node:path');
const fssafe = require('./filesystem-safe');
const logger = require('./logger');

const PRESETS = {
    'nextjs-supabase': {
        title: 'Next.js App Router + Supabase + Prisma',
        description: 'Reglas para Server Actions, RLS por operación, variables NEXT_PUBLIC_ y validación Zod.',
        content: `---
name: stack-preset-nextjs-supabase
description: Reglas específicas del stack Next.js App Router + Supabase + Prisma.
triggers:
  - always_on
---
# Stack Preset: Next.js + Supabase

1. **Server Actions & Route Handlers:** Verifica sesión y rol/tenant en el servidor al inicio de cada handler; nunca confíes en props del cliente o middleware como única barrera.
2. **Supabase RLS:** Toda tabla expuesta en \`public\` debe tener Row Level Security (RLS) habilitada con políticas explícitas para \`SELECT\`, \`INSERT\`, \`UPDATE\` y \`DELETE\`. Nunca uses \`SUPABASE_SERVICE_ROLE_KEY\` en código cliente ni en variables \`NEXT_PUBLIC_\`.
3. **Prisma / Base de Datos:** Usa queries tipadas del ORM; prohíbe \`$queryRawUnsafe\` y \`$executeRawUnsafe\` con strings concatenados.
4. **Validación y Renderizado:** Valida todo payload con \`zod\` en el servidor antes de mutar datos y evita \`dangerouslySetInnerHTML\` con contenido de usuario.
`
    },
    'node-api': {
        title: 'Node.js / Express / Fastify REST API',
        description: 'Reglas para APIs backend Node.js: CORS estricto, Rate Limiting, Helmet y queries parametrizadas.',
        content: `---
name: stack-preset-node-api
description: Reglas específicas del stack Node.js REST API.
triggers:
  - always_on
---
# Stack Preset: Node.js REST API

1. **CORS y Headers:** Configura CORS con lista blanca explícita de orígenes (nunca \`*\` en rutas autenticadas) y desactiva \`X-Powered-By\` / usa \`helmet\`.
2. **Rate Limiting y Auth:** Aplica rate limiting por IP/usuario en rutas públicas, login y recuperación; verifica JWT/sesión y pertenencia de recursos (IDOR) en cada controlador.
3. **Consultas y Payloads:** Usa consultas parametrizadas o ORM y valida \`req.body\` / \`req.params\` / \`req.query\` con allowlist estricta (sin Mass Assignment).
4. **Webhooks y Pagos:** Verifica firma criptográfica sobre el raw body antes de parsear o cambiar estados financieros.
`
    },
    'python-fastapi': {
        title: 'Python FastAPI + Pydantic + SQLAlchemy',
        description: 'Reglas para APIs Python/FastAPI: esquemas Pydantic estrictos, Depends auth y SQL seguro.',
        content: `---
name: stack-preset-python-fastapi
description: Reglas específicas del stack Python FastAPI.
triggers:
  - always_on
---
# Stack Preset: Python FastAPI

1. **Inyección de Dependencias Auth:** Protege rutas privadas y \`/admin\` mediante \`Depends(get_current_user)\` / \`Depends(require_admin)\` en el servidor.
2. **Pydantic Allowlist:** Usa modelos Pydantic separados para entrada y salida; nunca aceptes campos privilegiados (\`role\`, \`is_admin\`, \`credits\`) directamente en modelos de registro/perfil.
3. **SQLAlchemy / DB:** Usa consultas ORM o parámetros vinculados (\`text(...).bindparams(...)\`), nunca f-strings en SQL.
4. **Subidas y Secretos:** Valida \`content_type\`, magic bytes y tamaño máximo en \`UploadFile\`; carga secretos exclusivamente desde variables de entorno (\`pydantic-settings\`).
`
    }
};

function listPresets() {
    return Object.entries(PRESETS).map(([id, p]) => ({
        id,
        title: p.title,
        description: p.description
    }));
}

function getPreset(name) {
    if (!name || typeof name !== 'string') return null;
    return PRESETS[name.trim().toLowerCase()] || null;
}

function applyPreset(targetDir, presetName, dryRun = false) {
    const key = (presetName || '').trim().toLowerCase();
    const preset = getPreset(key);
    if (!preset) {
        const valid = Object.keys(PRESETS).join(', ');
        throw new Error(`Unknown preset "${presetName}". Available presets: ${valid}`);
    }
    const relPath = '.agents/rules/05-stack-preset.md';
    const destPath = fssafe.resolveSafeStrict(targetDir, relPath);
    if (dryRun) {
        logger.ok(`Dry run: Would apply stack preset "${key}" -> ${relPath}`);
        return relPath;
    }
    fssafe.ensureDir(path.dirname(destPath));
    fs.writeFileSync(destPath, preset.content, 'utf8');
    logger.ok(`Applied stack preset "${key}" -> ${relPath}`);
    return relPath;
}

module.exports = {
    listPresets,
    getPreset,
    applyPreset
};
