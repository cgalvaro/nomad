# Nomad: vídeo demo (v10, todas las funciones con visión de conjunto)

**Versión final: `out/nomad-demo-v10.mp4`.** Mismo montaje que v9, regrabado sobre la app con la UX simplificada (PR #3, menos texto y más visual).

Va en el pitch justo después de la slide 5. 90 s, 1920×1080, 30 fps, MP4 (H.264 + AAC). Rótulos en inglés.

Idea: el viaje de Valentina (Ciudad de México → Madrid) como hilo, y un **mapa de cómo funciona Nomad** que se ve entero al principio y vuelve antes de cada capítulo, haciendo zoom en la parte que viene. Así cada función se entiende dentro del flujo general:

```
                 HELP AT EVERY STEP: Assistant · Voice · Deadlines · City guide · Mentors
   (1) Your route  ───────────  (2) Autopilot  ───────────  (3) Checked and signed
                 AROUND THE MOVE: Plans · Universities · Employers · Experts · Mentor space
```

Cinco capítulos (barra arriba: 1 ROUTE · 2 AUTOPILOT · 3 SIGN · 4 HELP · 5 PARTNERS). Entre medias, snapshots ilustrados de viaje (llegadas en Barajas, primer día en la uni, Gran Vía, Retiro). La app real, grabada con Playwright contra `main` (`npm run dev`, cuenta demo@nomad.es), aparece en una ventana flotante con cámara; las funciones van numeradas 01–14.

## Funciones (guion base)

**Viajero**
1. **Checklist ordenado**: todos los trámites en su orden, con dependencias, fuente oficial y fecha de última verificación.
2. **Autopilot**: rellena el EX-17 desde tu perfil, comprueba la foto, prepara la tasa 790-012 y la cita; tú solo firmas.
3. **Cartera de documentos**: subes cada documento una vez y Nomad comprueba que es legible y válido.
4. **Experto y firma**: en First Class una gestora revisa antes de que firmes; luego el estado avanza hasta Resolved.
5. **Asistente con fuentes**: responde citando la página oficial.
6. **Agente de voz**: el asistente por voz, desde el micro.
7. **Plazos**: las fechas límite legales desde el día que llegas.
8. **Guía de ciudad**: Madrid para recién llegados (oficinas, campus, barrios, timos).
9. **Mentores**: gente con tu mismo pasaporte que ya hizo tu mudanza.

**Planes y web**
10. **Compass** (gratis), **Autopilot** (la IA lo hace, tú firmas) y **First Class** (experto y mentor). Puede pagar el viajero, la universidad o la empresa. Web pública con una página por audiencia.

**Espacios B2B**
11. **Universidad**: la cohorte y quién se atasca antes de que se cierre la ventana de la TIE.
12. **Empresa**: RR. HH. sigue cada permiso y renovación.
13. **Experto**: cola de revisión; abre el caso y aprueba antes de la firma.
14. **Mentor**: mentees, sesiones y ganancias.

## Escaleta (90 s)

| Tiempo | Escena | Qué se ve | Rótulo |
|---|---|---|---|
| 0–4.4 | Llegadas (ilustración) | Terminal al amanecer, panel split-flap, Valentina con su maleta | Valentina just landed in Madrid. |
| 4.4–6.4 | Move pass | Perfil: pase MEX → MAD (entra con el drop de la música) | Meet Valentina. |
| 6.4–13.4 | **Mapa: cómo funciona** | Se dibuja el flujo Route → Autopilot → Signed, luego "Help at every step" y "Around the move" | One app for the whole move. |
| 13.4–14.8 | Capítulo 1 | El mapa resalta "Your route" y hace zoom | Chapter 1 of 5 · Your route |
| 14.8–19.8 | 01 Checklist | Ruta por fases → TIE con plazo, tasa y página oficial | Every procedure, in order. / Deadlines and fees, from the official rules. |
| 19.8–21.8 | Snapshots (break) | Polaroids: Day one at uni, Gran Vía night one | Less paperwork. More Madrid. |
| 21.8–23.2 | Capítulo 2 | Zoom en "Autopilot" | Chapter 2 of 5 · Autopilot |
| 23.2–32.0 | 02 Autopilot | Pantalla completa, 4 cortes: EX-17, foto verificada, tasa 790-012, cita (chips que se suman) | Autopilot prepares it. |
| 32.0–35.4 | 03 Cartera | Sube un documento → comprobando → Verified | One document wallet. |
| 35.4–36.8 | Capítulo 3 | Zoom en "Checked and signed" (1 y 2 ya con check) | Chapter 3 of 5 |
| 36.8–46.6 | 04 Experto y firma | Checked by Marta Iglesias → firma → Submitted → Resolved + sello | An expert checks it. / You just sign. / Submitted. Then resolved. |
| 46.6–48.0 | Capítulo 4 | Zoom en la banda "Help at every step" | Chapter 4 of 5 · Help along the way |
| 48.0–54.7 | 05 Asistente, 06 Voz | Respuesta con fuente; micro → orbe con onda | Ask anything. / Or just say it. |
| 54.7–55.9 | Snapshot (bajón) | Polaroid: Sunday at Retiro | |
| 55.9–65.6 | 07 Plazos, 08 Ciudad, 09 Mentores | Calendario; mapa con filtros; Camila, mismo pasaporte | Never miss a date. / Madrid, as a local sees it. / Mentors with your passport. |
| 65.6–67.0 | Capítulo 5 | Zoom en la banda "Around the move" | Chapter 5 of 5 · Everyone around the move |
| 67.0–73.4 | 10 Planes y web | Planes (Studies ↔ With work procedures) + tarjetas; landing: viajeros, empresas, universidades, expertos, mentores | Three plans. / One Nomad, five audiences. |
| 73.4–85.4 | Mosaico + 11–14 B2B | Los 4 espacios; universidad sale del mosaico, empresa, experto (abre un caso), mentor | Universities / Employers / Experts / Mentors |
| 85.4–87.4 | Recap | El mapa entero, los tres pasos con check | Every step of the move. One app. |
| 87.4–90 | Cierre | Logo + URL | Take a seat. We handle the rest. |

## Notas honestas

- **Voz**: en la app la voz necesita una clave de servidor; sin ella el widget dice que la voz no está disponible. En el vídeo se ve el toque real en el micro y, encima, una animación (onda + transcripción) que representa la función. No es una captura de la voz funcionando.
- **Experto**: la aprobación del experto se aplica al estado guardado de Valentina igual que lo hace la consola (como en v7); no se graba ese paso.
- **Resolved**: la app avanza el estado con el atajo de presentación `Shift+F`. No se envía nada a ninguna autoridad.
- Los códigos de vuelo del panel ("NX 214"…) son ficticios. Plazos, formularios y tasas salen de la app.
- No salen las pantallas de sign in, sign up, onboarding ni setup.

## Cómo se genera

```
npm run dev -- -p 3107          # en la raíz, rama main
cd video
node record-v8.mjs              # graba las 16 escenas (SCENES=a,b para repetir algunas)
python v8/sheets.py auto sign   # hojas de contacto para elegir los "from" del timeline
PREVIEW=8,23,86 node render-v8.mjs     # fotogramas sueltos para revisar
OUT=nomad-demo-v10 node render-v8.mjs   # v10 (90 s): out/nomad-demo-v10.mp4
TIMELINE=timeline-v8.mjs node render-v8.mjs   # v8 (60 s): out/nomad-demo-v8.mp4
```

- `v8/timeline.mjs`: la escaleta v9 por duraciones (capítulos, escena, segundo de la grabación, rótulos), con comprobación de que el break y el bajón de la música caen donde toca. `v8/timeline-v8.mjs`: el corte de 60 s.
- `v8/stage.html`: el compositor. `render(t)` dibuja el fotograma t de forma determinista (mapa, capítulos, ilustraciones SVG, ventana de la app con cámara, rótulos cinéticos, sello).
- `render-v8.mjs`: recorre todos los fotogramas con Playwright, los pasa a ffmpeg y monta la música. Si se vuelve a grabar una escena, borra `out/tmp/fr8/<escena>` o no uses `SKIP_FRAMES`.

Música: "Epic Electronic Beat" de Tunetank (Pixabay Music, licencia de contenido de Pixabay), la misma pista que v7. En v9 arranca en el segundo 4.38: drop a 4.4 s, break en los snapshots (19.8–21.8 s) y bajón en el Retiro (54.7 s); fundido al final.

Versiones anteriores: v9 (90 s, grabado antes de la UX simplificada), v8 (60 s, mismo estilo sin mapa) y v7 (solo viajero): https://youtu.be/fdwQFS5ASb0
