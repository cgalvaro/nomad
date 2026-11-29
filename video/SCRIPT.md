# Nomad: vídeo demo de 1 minuto (v8, todas las funciones)

Va en el pitch justo después de la slide 5. 60 s exactos, 1920×1080, 30 fps, MP4 (H.264 + AAC). Rótulos en inglés.

Idea: el viaje de Valentina (Ciudad de México → Madrid) como hilo. Snapshots ilustrados de viaje (llegadas en Barajas, primer día en la uni, Gran Vía, Retiro) entre escenas de la app real, grabadas con Playwright contra `main` (`npm run dev`, cuenta demo@nomad.es). La app aparece en una ventana flotante con cámara que hace zoom; tipografía cinética, numeración 01–13 de las funciones, una barra MEX → MAD que avanza durante todo el vídeo y cortes en el tempo de la música.

## Funciones (guion base)

**Viajero**
1. **Checklist ordenado**: todos los trámites en su orden, con dependencias, fuente oficial y fecha de última verificación.
2. **Autopilot**: rellena el EX-17 desde tu perfil, comprueba la foto, prepara la tasa 790-012 y la cita; tú solo firmas.
3. **Asistente con fuentes**: responde citando la página oficial.
4. **Agente de voz**: el asistente por voz, desde el micro.
5. **Cartera de documentos**: subes cada documento una vez y Nomad comprueba que es legible y válido.
6. **Plazos**: las fechas límite legales desde el día que llegas.
7. **Guía de ciudad**: Madrid explicado para recién llegados (oficinas, campus, barrios, timos).
8. **Mentores**: gente con tu mismo pasaporte que ya hizo tu mudanza.

**Planes**
9. **Compass** (gratis, ves el camino), **Autopilot** (la IA lo hace, tú firmas) y **First Class** (además un experto lo revisa y un mentor te acompaña). Puede pagar el viajero, la universidad o la empresa.

**Espacios B2B**
10. **Universidad**: la cohorte y quién se atasca antes de que se cierre la ventana de la TIE.
11. **Empresa**: RR. HH. sigue cada permiso y renovación.
12. **Experto**: cola de revisión; aprueba cada expediente antes de la firma.
13. **Mentor**: mentees, sesiones y ganancias.

## Escaleta

| Tiempo | Escena | Qué se ve | Rótulo |
|---|---|---|---|
| 0–3.4 | Llegadas (ilustración) | Terminal al amanecer, panel de llegadas split-flap, Valentina con su maleta | Valentina just landed in Madrid. |
| 3.4–5.1 | Move pass | Perfil: pase MEX → MAD (entra con el drop de la música) | Meet Valentina. |
| 5.1–8.4 | 01 Checklist | Ruta por fases → TIE con plazo y fuente oficial | Every procedure, in order. |
| 8.4–15.1 | 02 Autopilot | Pantalla completa, 4 cortes: EX-17 rellenado, foto verificada, tasa 790-012 pagada, cita reservada (chips que se van sumando) | Autopilot prepares it. |
| 15.1–18.8 | 02 Experto + firma | "Checked by Marta Iglesias" → escribe su firma | An expert checks it. / You just sign. |
| 18.8–20.8 | Snapshots (break de la música) | Polaroids: Day one at uni, Gran Vía night one | Less paperwork. More Madrid. |
| 20.8–23.3 | 03 Asistente | Pregunta "How do I get my TIE?" → respuesta con fuente y fecha | Ask anything. |
| 23.3–25.3 | 04 Voz | Micro → orbe con onda y transcripción | Or just say it. |
| 25.3–27.8 | 05 Cartera | Sube un documento → comprobando → Verified | One document wallet. |
| 27.8–30.0 | 06 Plazos | Calendario de fechas legales | Never miss a date. |
| 30.0–31.0 | Snapshot | Polaroid: Sunday at Retiro | |
| 31.0–33.4 | 07 Ciudad | Mapa de Madrid, filtros | Madrid, as a local sees it. |
| 33.4–36.2 | 08 Mentores | Camila Herrera, mismo pasaporte | Mentors with your passport. |
| 36.2–39.4 | 09 Planes | Página de planes (Studies ↔ With work procedures) + tarjetas Compass / Autopilot / First Class | Three plans. |
| 39.4–41.0 | Web pública | La landing por audiencias, 5 cortes rápidos: viajeros, empresas, universidades, expertos, mentores (/mentoring) | One Nomad, five audiences. |
| 41.0–41.8 | Mosaico | Los 4 espacios a la vez | Everyone on the same page. |
| 41.8–50.6 | 10–13 B2B | Universidad (sale del mosaico), empresa, consola del experto (abre un caso), ganancias del mentor | Universities / Employers / Experts / Mentors |
| 50.6–53.7 | Resuelto | La TIE pasa a Resolved + sello "RESOLVED · MADRID · TIE" | Resolved. On to the next one. |
| 53.7–60 | Cierre | Muro de polaroids → logo en el drop, URL | Take a seat. We handle the rest. |

## Notas honestas

- **Voz**: en la app la voz necesita una clave de servidor; sin ella el widget dice que la voz no está disponible. En el vídeo se ve el toque en el micro de la app real y, encima, una animación (onda + transcripción) que representa la función. No es una captura de la voz funcionando.
- **Experto**: la aprobación del experto se aplica al estado guardado de Valentina igual que lo hace la consola (como en v7); no se graba ese paso.
- **Resolved**: la app avanza el estado con el atajo de presentación `Shift+F`. No se envía nada a ninguna autoridad.
- Los nombres de vuelos del panel ("NX 214"…) son ficticios. Ningún dato oficial inventado: plazos, formularios y tasas salen de la app.

## Cómo se genera

```
npm run dev -- -p 3107          # en la raíz, rama main
cd video
node record-v8.mjs              # graba las 16 escenas (SCENES=a,b para repetir algunas)
python v8/sheets.py auto sign   # hojas de contacto para elegir los "from" de v8/timeline.mjs
PREVIEW=3.5,20,52 node render-v8.mjs   # fotogramas sueltos para revisar
node render-v8.mjs              # MP4 final: out/nomad-demo-v8.mp4 (fuera de git)
```

- `v8/timeline.mjs`: la escaleta (tiempos, escena, segundo de la grabación, rótulos) y el desfase de la música.
- `v8/stage.html`: el compositor. `render(t)` dibuja el fotograma t de forma determinista (ilustraciones SVG, ventana de la app con cámara, rótulos cinéticos, flashes, sello).
- `render-v8.mjs`: recorre los 1800 fotogramas con Playwright, los pasa a ffmpeg y monta la música.

Música: "Epic Electronic Beat" de Tunetank (Pixabay Music, licencia de contenido de Pixabay), la misma pista que v7, arrancando en el segundo 5.4 para que el drop caiga en 3.4 s, el break en los snapshots (18.8–20.8 s) y el último bajón justo antes del logo (53.7 s).

Versión anterior (v7, solo viajero): https://youtu.be/fdwQFS5ASb0
