# Nomad

> **Moving abroad shouldn't be this painful.** · *Take a seat. We handle the rest.*

Nomad es el agente de IA que se encarga del papeleo de mudarse a otro país. Prototipo web (PWA) en inglés: checklist personalizado y ordenado por dependencias, con **fuente oficial y fecha de verificación** en cada paso, un **Autopilot** que prepara formularios, documentos, citas y tasas, y mentores que ya hicieron tu mismo camino. **Nada se envía sin el OK del usuario** ("tú solo firmas").

Mercado de entrada: estudiantes no UE que llegan a España, **Madrid primero**; después su primer empleo, empresas que contratan desde fuera, y por último Italia y Francia.

## Planes (trimestrales, cancelación en cualquier momento)

| Plan | Qué incluye | Estudio | Con trámites de trabajo |
|---|---|---|---|
| Compass | Ver todos los trámites, en orden, con fuente y fecha | Gratis | Gratis |
| Autopilot | La IA gestiona los trámites; tú apruebas y firmas | 12,99 €/trimestre | 19,99 €/trimestre |
| First Class | Una persona lo gestiona: mentor de tu mismo caso + experto | 24,99 €/trimestre | 39,99 €/trimestre |

La universidad o la empresa pueden pagar la parte con persona. Universidades: ~1 € por estudiante y mes, facturado anualmente. Empleadores: 39,99 € por empleado extranjero y trimestre.

## Arrancar

```bash
npm install
cp .env.example .env.local   # opcional: claves
npm run dev                  # http://localhost:3000
```

- Sin claves **todo funciona**: el asistente responde en modo offline (busca en el contenido verificado y cita fuente y fecha) y el botón de voz avisa de que no puede conectar.
- `ANTHROPIC_API_KEY` activa el asistente con Claude (respuestas estructuradas y solo desde el contenido verificado).
- `OPENAI_API_KEY` activa el agente de voz (OpenAI Realtime, del `voice-agent-kit`).
- Despliegue: Vercel (importar el repo y añadir las variables de entorno).

## Rutas

| Ruta | Qué es |
|---|---|
| `/` | Landing de Nomad (si hay perfil: "Continue to your plan") |
| `/onboarding` | Alta: demo travellers (Valentina, Wei…) o flujo propio (pasaporte, ciudad, motivo, código de invitación) |
| `/home` | Resumen, Nomad pass y progreso |
| `/tasks` | Plan: checklist en orden y mapa de dependencias |
| `/autopilot` | Cola de trámites preparados por el agente para aprobar y firmar |
| `/mentors` | Mentores: mismo pasaporte, misma ciudad |
| `/chat`, `/chat/assistant` | Chats y asistente con fuente y fecha |
| `/city`, `/documents`, `/deadlines` | Guía de ciudad, documentos, calendario |
| `/plans` | Planes y facturación |
| `/profile` | Perfil y cambio de perfil demo |
| `/office` | University panel (pública, para oficinas internacionales) |
| `/employer` | Employer workspace (pública) |
| `/expert` | Expert console (pública, validación de trámites) |

## Estructura

| Ruta | Qué es |
|---|---|
| `content/*.json` | Trámites por ciudad con `dependsOn`, `officialSourceUrl`, `lastVerified`, `verificationStatus`, `appliesTo`… y perfiles demo (`personas.json`) |
| `lib/content.ts` | Genera el checklist por nacionalidad/motivo y lo ordena según dependencias |
| `lib/assistant.ts` + `app/api/assistant` | Asistente: Claude con salida estructurada + modo offline |
| `public/voice-agent.js` + `app/api/session` | Agente de voz con herramientas de la app |
| `app/globals.css` | Sistema de diseño: tokens en variables CSS, modo claro/oscuro, utilidades |
| `components/AppShell.tsx` | Sidebar (escritorio), barra superior y tab bar (móvil), selector de tema |

## Diseño

Inter (texto), Inter Tight (títulos) y JetBrains Mono (códigos, fechas, precios). Un solo acento, bordes de 1 px, modo claro y oscuro (`nomad-theme` en `localStorage`; por defecto, el del sistema). Tokens: `paper, card, line, ink, ink-2, ink-3, accent, ok, stamp`, más `surface, sunk, muted, faint, line-2, btn, btn-text`. Utilidades: `card, eyebrow, display, chip, pill, meter, btn, btn-primary, btn-ghost, hairline, grid-hero, tnum`.

## Qué es simulado
- Chats con personas, mentores, cohorte de la universidad, pagos y envíos de Autopilot: demo en sandbox, **no se envía nada a ninguna autoridad**.
- Precios = hipótesis del piloto.
- Estado en `localStorage` del navegador; sin datos personales reales.

## Fuentes pendientes de verificar
Marcadas en la app como "Source pending". Ver el campo `todo` en `content/*.json`.

## Qué es simulado en el prototipo

Para el equipo; nada de esto se muestra en la interfaz (la app se presenta como un producto real).

- **Sin backend**: todos los datos (perfil, checklist, runs de Autopilot, documentos, chats, sesión y cuentas) viven en el navegador (`localStorage` e IndexedDB). Las contraseñas se comprueban en el cliente (solo para el prototipo).
- **Envíos a la administración**: al firmar en Autopilot no se envía nada. El estado avanza solo con marcas de tiempo guardadas: "Submitted" al firmar, "With the authority" a los ~20 s y "Resolved" a los ~60 s (continúa tras recargar). Atajo oculto para presentar: `Shift+F` en la página del run avanza al siguiente estado.
- **Pagos**: planes, tasas (Modelo 790) y facturas no mueven dinero; cambiar de plan solo cambia lo que se ve.
- **Subida de documentos**: la comprobación automática (legible, caducado, PDF vacío) es una simulación determinista según nombre y tamaño del archivo; los archivos se quedan en el navegador. Los documentos de la cartera de la cuenta demo y de los casos del Expert console son imágenes ilustradas generadas en un canvas (`lib/documents.ts`).
- **Respuestas de mentores, expertos y empleados**: son guionizadas por palabras clave y llegan tras unos segundos (se entregan aunque cambies de página). "Ask X to upload" en el panel de empresa simula la llegada del archivo.
- **Datos de B2B**: la cohorte de la universidad se genera de forma determinista; las cifras se calculan a partir de esos datos. Los casos de la cola del experto (Kenji Watanabe, Amira Haddad) y Lumen Labs Madrid son ficticios.
- **Asistente y voz**: sin claves, el asistente responde offline desde el contenido verificado y la voz no está disponible.

### Cuentas de prueba

| Email | Contraseña | Qué es |
|---|---|---|
| `demo@nomad.es` | `nomad1234` | Datos de ejemplo en todos los espacios (viajera Valentina Ríos; en Mentor es Camila Herrera) |
| `onboarding@nomad.es` | `nomad1234` | Empieza de cero (onboarding) |
