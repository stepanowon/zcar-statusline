# zcar-statusline

[한국어](README.md) | [English](README.en.md) | [日本語](README.ja.md) | [简体中文](README.zh.md) | **Español** | [Português](README.pt.md) | [Français](README.fr.md) | [Deutsch](README.de.md) | [Tiếng Việt](README.vi.md)

Un plugin que pone el ojo rojo de KITT, de *El coche fantástico* (*Knight Rider*), en la línea de estado de Claude Code.
Cuantos más tokens usas, más rápido se mueve la luz de un lado a otro; junto a ella aparecen el total de tokens y el coste de la sesión.
En lugar del escáner puedes encender una [hoguera o una vela](#hoguera-y-vela) y verla arder mientras Claude trabaja.
También puedes mostrar el modelo, el contexto, Git, los límites de uso y más, así que no necesitas otra herramienta para la línea de estado.

![Animación: la luz roja se mueve de un lado a otro, se acelera al usar más tokens y se apaga cuando termina el trabajo](images/scanner.gif)

| Hoguera `/zcar fire` | Vela `/zcar candle` |
| --- | --- |
| ![Animación: una hoguera arde sobre los troncos y se reduce a brasas cuando termina el trabajo](images/campfire.gif) | ![Animación: una vela titila y se apaga cuando termina el trabajo, dejando la mecha al rojo](images/candle.gif) |

[![David Hasselhoff sentado en el capó de KITT con el pulgar en alto (enlaza a Namuwiki, en coreano)](images/knight-rider.png)](https://namu.wiki/w/%EC%A0%84%EA%B2%A9%20Z%20%EC%9E%91%EC%A0%84)

- [Instalación](#instalación)
- [Configuración](#configuración)
- [Cómo leer la pantalla](#cómo-leer-la-pantalla)
- [Uso en Codex CLI (experimental)](#uso-en-codex-cli-experimental)
- [Desinstalación](#desinstalación)
- [Conviene saber](#conviene-saber)
- [Privacidad](#privacidad)
- [Desarrollo](#desarrollo)

## Instalación

### Requisitos

- Se recomienda Claude Code 2.1.348 o posterior (la versión con la que se desarrolló y probó)
- Claude Code en una terminal, la pestaña Code de la aplicación de escritorio (sesiones locales) o la extensión de VS Code
- Se recomienda una terminal con color verdadero (true color)

### Desde Claude Code

```
/plugin install zcar-statusline --marketplace stepanowon/zcar-statusline
```

Responde `y` a `Add marketplace?` y elige un ámbito (scope). Elige user para tenerlo en todos los proyectos.

### Desde una shell

```
claude plugin install zcar-statusline --marketplace stepanowon/zcar-statusline
```

Reinicia las sesiones de Claude Code que ya estuvieran abiertas.

### Actualizar desde una versión anterior

Lo que guardaste con `/zcar` se conserva al actualizar.

**Dentro de Claude Code**

1. Escribe `/plugin`, ve a la pestaña **Marketplaces** y selecciona `zcar-statusline`.
2. Elige **Update marketplace**. Se renueva la lista y se actualiza el plugin.
3. Escribe `/reload-plugins` para aplicarlo a una sesión abierta. Si no, se aplicará la próxima vez que inicies Claude Code.

Activa la actualización automática (auto-update) en el mismo menú para recibir las próximas versiones sin hacer nada.

**Desde una shell**

Ejecuta los dos comandos en orden y reinicia Claude Code. El primero solo renueva la lista, así que el segundo también es necesario.

```
claude plugin marketplace update zcar-statusline
claude plugin update zcar-statusline@zcar-statusline
```

**Comprobar la versión**

Este comando muestra la versión instalada.

```
claude plugin list
```

## Configuración

### Elegir elementos en el panel

Escribe `/zcar` en Claude Code para abrir el panel de configuración. Los cambios se ven al instante en la línea de estado y se conservan en las sesiones siguientes.

| Tecla | Acción |
| --- | --- |
| ↑ ↓ o Tab | Moverse entre los elementos |
| Espacio | Cambiar el elemento seleccionado: `apagado → línea 1 → línea 2 → línea 3` |
| Esc | Cerrar el panel |

`[1]`, `[2]` y `[3]` delante de un elemento indican su línea; `[ ]` significa que está apagado. A los botones de arriba también se llega con las flechas y se pulsan con Espacio. El panel muestra este orden en la parte superior y, debajo de los botones, un enlace para dar una estrella al repositorio en GitHub.

| Botón | Acción |
| --- | --- |
| `Suggested` | Usar los elementos sugeridos |
| `Clear` | Apagar todos los elementos añadidos |
| `Hide own status line` / `Show own status line` | Ocultar o mostrar la salida de tu propio `statusLine` |
| `Colors: …` | Cambiar los dos colores que se alternan en los elementos |
| `Light: …` | Recorrer `scanner → fire → candle` |

### Definir elementos con un comando

Los elementos se muestran en el orden en que los escribes. Una `/` empieza una línea nueva, hasta un máximo de tres.

```
/zcar model effort branch diff / context 5h 5h-reset week
```

| Comando | Acción |
| --- | --- |
| `/zcar` | Abrir el panel de configuración |
| `/zcar <elemento> … / <elemento> …` | Mostrar solo estos elementos, en este orden |
| `/zcar default` | Usar los elementos sugeridos |
| `/zcar off` | Apagar todos los elementos añadidos (el escáner, la hoguera o la vela se mantienen) |
| `/zcar fire` / `/zcar candle` / `/zcar scanner` | Cambiar a la hoguera / la vela / el escáner |
| `/zcar color <color> <color>` | Definir los dos colores que se alternan en los elementos |
| `/zcar color off` | Desactivar los colores de los elementos |

Un elemento activado en el panel se añade al final de su línea, así que el comando es más cómodo cuando importa el orden.

### Hoguera y vela

`/zcar fire` enciende una hoguera en las cuatro filas de la izquierda, en lugar del escáner. Tus elementos van a su lado, en las filas 1 a 3, y `tok/s`, el total y el coste, en la fila 4. `/zcar candle` enciende una vela, de más o menos la mitad de ancho. `/zcar scanner` vuelve al escáner. El botón `Light` del panel también lo cambia.

![Línea de estado con la hoguera encendida](images/campfire.gif)

![Línea de estado con la vela encendida](images/candle.gif)

- Cuantos más tokens usas, más altas y vivas son las llamas. Cuando termina el trabajo, la hoguera se reduce a troncos y brasas, y la vela, a una mecha al rojo.
- La salida de tu propio `statusLine` va arriba, a la derecha del fuego, y los elementos ocupan las filas que quedan.
- Si hay menos de cuatro filas libres, el fuego se dibuja más pequeño.
- En Codex CLI se elige con `light` en `~/.codex/zcar.json`. Codex muestra como máximo tres filas de la línea de estado, así que allí el fuego mide tres filas de alto.

### Colores de los elementos

Elige dos colores y los elementos los alternan como fondo, cada uno con un color de texto adecuado, en lugar de los separadores `|`. Los `tok/s`, el `total` y el coste de la última línea también los usan. El valor predeterminado es `amber + blue`; las configuraciones sin colores guardadas por una versión anterior los mantienen desactivados. Cada pulsación del botón `Colors` del panel pasa a la siguiente pareja:

`amber + blue → cyan + pink → teal + purple → amber + purple → teal + pink → cyan + purple → off → amber + blue`

El comando acepta dos colores cualesquiera. Se distinguen mejor si uno es de los fondos claros con texto oscuro (`cyan`, `teal`, `amber`) y el otro de los fondos intensos con texto claro (`blue`, `purple`, `pink`).

```
/zcar color teal pink
```

Los avisos de uso (amarillo, rojo) y el verde y el rojo de `diff` se mantienen como color del texto, en un tono adecuado a cada fondo. Las terminales con `NO_COLOR` definido no muestran colores en los elementos.

### Elementos disponibles

| Nombre | Muestra | Ejemplo |
| --- | --- | --- |
| `model` | Modelo | `Opus 5.5` |
| `effort` | Esfuerzo de razonamiento (thinking effort) | `effort high` |
| `context` | Contexto usado, en tokens y porcentaje | `ctx 46.0k/200k 23%` |
| `branch` | Rama de Git | `git main` |
| `diff` | Cambios sin confirmar (archivos con seguimiento) | `+81 -45` |
| `5h` / `5h-reset` | Uso del bloque de 5 horas / tiempo hasta que se reinicia | `5h 7%` / `5h reset 1h 28m` |
| `week` / `week-reset` | Uso semanal / tiempo hasta que se reinicia | `week 5%` / `week reset 3d 4h` |
| `week-opus` / `week-sonnet` / `week-fable` | Uso semanal de un solo modelo | `week opus 12%` |
| `cwd` | Directorio de trabajo | `~/app` |
| `tokens` | Tokens de la sesión: entrada (con escrituras en caché) / salida / lecturas de caché | `in 5.2k out 613 cached 39.8k` |
| `cache-hit` | Parte de la entrada que se leyó de la caché | `cache hit 93%` |
| `duration` | Tiempo desde que empezó la sesión | `session 1h 5m` |
| `turns` | Prompts enviados | `prompts 12` |
| `version` | Versión de Claude Code | `v2.1.348` |

Los elementos sugeridos son `model effort branch diff cwd / context 5h 5h-reset week week-reset`.

### Si un elemento no aparece

- **Todavía no se conoce su valor.** Un elemento sin valor se oculta. `context` aparece tras la primera respuesta. `effort` empieza con el nivel que tengas configurado o con el último que usó ese modelo; si no hay ninguno, aparece tras la primera solicitud.
- **No hay espacio.** La línea de estado tiene cinco filas en total. Si tu propio `statusLine` ocupa tres, solo cabe una línea además del escáner, y las últimas líneas son las primeras en ocultarse. `Hide own status line` en el panel libera espacio.
- **El modelo no tiene un límite propio.** `week-opus`, `week-sonnet` y `week-fable` solo aparecen si tu cuenta tiene un límite semanal para ese modelo.
- **No usas una suscripción.** Los elementos `5h` y `week` solo aparecen si has iniciado sesión con una suscripción de claude.ai.

El uso se pone amarillo al 60 % y rojo al 85 %. Los valores se actualizan en torno a cada solicitud y cada 10 segundos; el uso semanal de cada modelo se consulta como máximo una vez cada 5 minutos.

### Cambiar la velocidad y los colores

Clona el repositorio, edita las constantes siguientes y ejecuta `claude --plugin-dir <carpeta>`.

| Constante | Predeterminado | Significado |
| --- | --- | --- |
| `WINDOW_MS` en `shared/rate.ts` | `5000` | Intervalo de uso que determina la velocidad, en milisegundos |
| `TRACK_CELLS` en `shared/scanner.ts` | `24` | Ancho del escáner, en celdas |
| `MIN_SPEED` / `MAX_SPEED` en `shared/scanner.ts` | `4` / `44` | Velocidad mínima / máxima, en celdas por segundo |
| `MAX_RATE` en `shared/scanner.ts` | `5000` | `tok/s` con los que el escáner alcanza la velocidad máxima |
| `BASE_HEAT` en `shared/scene.ts` | `0.75` | Intensidad del fuego al trabajar sin usar tokens, de 0 a 1 |
| `MIN_PACE` / `MAX_PACE` en `shared/scene.ts` | `0.8` / `1.7` | Rapidez con que se mueven las llamas |
| `MAX_RATE` en `shared/scene.ts` | `5000` | `tok/s` con los que el fuego alcanza su mayor altura |
| `columns` en `shared/campfire.ts` | `13` | Ancho de la hoguera, en celdas |

Los colores del escáner están en `LAMP` (las luces) y `HOUSING` (el resplandor de detrás), en `shared/scanner.ts`, y los de las llamas, en `FLAME`, en `shared/scene.ts`.

## Cómo leer la pantalla

![Línea de estado con el modelo, el esfuerzo, Git, el contexto, los límites de uso y el desglose de tokens en tres líneas con colores de fondo, encima del escáner rojo, los tokens por segundo, el total de tokens y el coste](images/color-snapshot.png)

| Indicador | Significado |
| --- | --- |
| Escáner | Se mueve más rápido cuantos más tokens se usaron en los últimos 5 segundos. Se frena y se apaga cuando termina el trabajo. |
| Hoguera, vela | Arde más alta y más viva cuantos más tokens se usaron en los últimos 5 segundos. Se va apagando cuando termina el trabajo. |
| `1.2k tok/s` | Media de tokens por segundo en los últimos 5 segundos; `idle` en reposo |
| `total 2.73M tok` | Todos los tokens usados en esta sesión |
| `~$3.41` | Coste estimado de esta sesión, la misma cifra que `/cost` |

En una terminal donde la variable de entorno `NO_COLOR` desactiva el color, el brillo se dibuja con caracteres sombreados, también en la hoguera y la vela.

![El escáner en funcionamiento, dibujado con caracteres sombreados y sin color](images/no-color-snapshot.png)

### Velocidad del escáner e intensidad del fuego

| Media en 5 segundos | Velocidad del escáner | Intensidad de la hoguera o la vela |
| --- | --- | --- |
| 0 tok/s (trabajando, por ejemplo al ejecutar una herramienta) | 4 celdas por segundo | 75 % |
| 60 tok/s | unas 23 celdas por segundo | alrededor del 87 % |
| 700 tok/s | unas 35 celdas por segundo | alrededor del 94 % |
| 5000 tok/s o más | 44 celdas por segundo (velocidad máxima) | 100 % |

### Qué se cuenta

| Tokens | `tok/s` | `total` |
| --- | :---: | :---: |
| Entrada | ✓ | ✓ |
| Escrituras en caché | ✓ | ✓ |
| Salida | ✓ | ✓ |
| Lecturas de caché | | ✓ |

- Se incluyen los tokens usados por los subagentes.
- Las lecturas de caché no cuentan en `tok/s` porque cada solicitud vuelve a leer toda la conversación, lo que mantendría el escáner siempre a la velocidad máxima.
- La salida que aún se está escribiendo se estima por su longitud y se corrige con el recuento de la API cuando termina la respuesta.

## Uso en Codex CLI (experimental)

El mismo repositorio también se instala como plugin de Codex CLI. Las líneas de estado personalizadas siguen siendo una función experimental de Codex y pueden cambiar.
Se necesita Codex CLI 0.173 o posterior y Node.js 22.18 o posterior.

```
codex features enable tui_extensions_statusline
codex plugin marketplace add stepanowon/zcar-statusline
codex plugin add zcar-statusline@zcar-statusline
```

Reinicia Codex y elige `/statusline` → **Choose a status line provider** → **zcar statusline**.

Elige los elementos en `~/.codex/zcar.json`. Una `/` empieza una línea nueva, y los cambios guardados se ven en cosa de un segundo.

```json
{
  "items": "model effort branch / context 5h week",
  "colors": "amber blue",
  "light": "fire"
}
```

| Elemento | Muestra |
| --- | --- |
| `model` | Modelo |
| `effort` | Esfuerzo de razonamiento |
| `context` | Contexto usado y qué parte de la ventana ocupa |
| `branch` | Rama de Git |
| `diff` | Líneas añadidas y eliminadas desde el último commit |
| `5h` | Uso del límite de 5 horas |
| `5h-reset` | Tiempo hasta que se reinicia el límite de 5 horas |
| `week` | Uso del límite semanal |
| `week-reset` | Tiempo hasta que se reinicia el límite semanal |
| `cwd` | Directorio de trabajo |
| `tokens` | Tokens de entrada, de salida y en caché |
| `cache-hit` | Tasa de aciertos de la caché de prompts |
| `duration` | Tiempo desde que se creó la conversación |
| `version` | Versión de Codex |

- Colores: dos distintos de `cyan teal amber blue purple pink`, u `off`
- Luz (`light`): `scanner` (predeterminado), `fire` o `candle`
- Si el nombre de un elemento o de un color es incorrecto, un aviso como `zcar: Unknown item: …` ocupa el lugar de la segunda línea de elementos. Si lo incorrecto es un elemento, se muestran los sugeridos en su lugar.
- Los elementos para los que Codex no envía ningún valor se omiten.

![Línea de estado de tres filas en Codex CLI con la hoguera encendida](images/codex-campfire.png)

![Línea de estado de tres filas en Codex CLI con la vela encendida](images/codex-candle.png)

Codex redibuja la línea de estado solo una vez por segundo, así que la luz del escáner avanza a saltos y a una única velocidad mientras se usan tokens, y la hoguera y la vela cambian de forma una vez por segundo. Solo se muestran tres filas, por lo que los elementos de la tercera línea van después del coste. No hay panel `/zcar`. Los detalles y la forma de desinstalarlo están en [codex/README.md](codex/README.md) (en coreano).

## Desinstalación

### Desactivarlo temporalmente

Ejecuta esto en una shell y reinicia Claude Code. Usa `enable` en lugar de `disable` para volver a activarlo.

```
claude plugin disable zcar-statusline@zcar-statusline
```

### Eliminarlo por completo

1. Desinstala el plugin. Dentro de Claude Code también sirve `/plugin uninstall zcar-statusline`.

   ```
   claude plugin uninstall zcar-statusline@zcar-statusline
   ```

   Si lo instalaste en un ámbito distinto de user, añade `--scope project` o `--scope local`.

2. Elimina el marketplace que se añadió con él.

   ```
   claude plugin marketplace remove zcar-statusline
   ```

3. Lo que guardaste con `/zcar` permanece tras la desinstalación. Si no lo necesitas, borra el archivo cuyo nombre empieza por `zcar-statusline_` en `~/.claude/plugins/store/`. Si lo conservas, recuperarás tu configuración al instalarlo de nuevo.

4. Reinicia las sesiones de Claude Code que estén abiertas.

Si quitaste `statusLine` de `settings.json`, la línea de estado quedará vacía hasta que vuelvas a ponerlo.

## Conviene saber

- **El coste es una estimación, no tu factura.** El uso cubierto por una suscripción no se cobra por este importe.
- Los tokens de entrada se cuentan de golpe cuando termina una respuesta, así que la velocidad puede dar un salto en ese momento.
- Las solicitudes que el motor hace por su cuenta, como compactar la conversación, no están en `total`.
- Si la línea de estado no tiene ninguna fila libre, el escáner o el fuego se coloca a la izquierda de tu propia salida o no se muestra.

## Privacidad

- **Red:** con los elementos sugeridos no se envía ninguna solicitud. Solo cuando `week-opus`, `week-sonnet` o `week-fable` está activado se consulta el uso de tu cuenta al servidor de Anthropic (`api.anthropic.com`). Claude Code añade las credenciales por sí mismo; el plugin no puede verlas.
- **Datos guardados:** en este equipo solo se guardan tu configuración de `/zcar`, el uso consultado de cada modelo y el último nivel de esfuerzo que usó cada modelo.
- **Datos leídos:** para contar los tokens usados antes de la instalación o en ejecuciones anteriores, lee las transcripciones de la sesión actual y de sus subagentes, y usa únicamente sus recuentos de tokens.
- **Comandos:** ejecuta `git` mientras `branch` o `diff` está activado, o mientras el panel de configuración está abierto.

## Desarrollo

```
claude --plugin-dir .       # ejecutar desde esta carpeta sin instalar
claude plugin test .        # ejecutar las pruebas
claude plugin validate .    # comprobar el manifiesto y los módulos
node --test codex/tests/check.mjs  # comprobar la versión para Codex
npx -p typescript@5 tsc -p .  # comprobar los tipos, una vez que el primer comando los haya generado
```

| Archivo | Función |
| --- | --- |
| **`claude/`** | **Para Claude Code** |
| `claude/hooks.json` | Indica el módulo que carga Claude Code |
| `claude/register.tsx` | Recibe los eventos, cuenta los tokens y ejecuta `/zcar` |
| `claude/statusline.tsx` | Dibuja la línea de estado en la terminal |
| `claude/band.tsx` | Dibuja la línea de estado en la aplicación de escritorio y VS Code |
| `claude/pane.tsx` | El panel de configuración: sus botones y teclas |
| `claude/meter.ts` | Mide la velocidad y mueve la luz |
| `claude/totals.ts` | Suma los tokens y el coste de la sesión |
| `claude/facts.ts`, `claude/effort.ts` | Reúnen lo que muestran los elementos |
| `claude/settings.ts` | Guarda la disposición elegida |
| `claude/theme.ts` | Los colores de aviso cuando no hay fondo |
| `claude/limits.ts` | Consulta y lee el uso semanal de cada modelo |
| **`codex/`** | **Para Codex CLI** |
| `codex/statusline.mjs`, `codex/provider.ts` | El servidor MCP de la línea de estado y lo que dibuja |
| `codex/resolve.mjs` | Permite que Node encuentre los módulos compartidos |
| `codex/fire.ts` | Dibuja la hoguera y la vela en el formato que acepta Codex |
| `codex/mcp.json` | Cómo se inicia el servidor |
| **`shared/`** | **Código que usan ambos plugins** |
| `shared/items.ts` | Los elementos disponibles y cómo se escriben |
| `shared/colors.ts` | Los colores de fondo y de texto de los elementos, y sus parejas |
| `shared/layout.ts` | Coloca los elementos en líneas y lee los argumentos de `/zcar` |
| `shared/display.ts` | Lo que muestran ambas versiones: líneas, cifras y colores de aviso |
| `shared/rate.ts` | Tokens por segundo en los últimos 5 segundos |
| `shared/git.ts` | Lee la rama y el diff |
| `shared/scanner.ts` | La velocidad, la estela y los colores del escáner |
| `shared/campfire.ts` | Dibuja las llamas, los troncos y las chispas de la hoguera |
| `shared/candle.ts` | Dibuja la vela y su llama |
| `shared/scene.ts` | Convierte ambos fuegos en caracteres y colores, y fija su intensidad |
| `shared/usage.ts` | Suma el uso y da formato a los números |
| `*/tests/` | Las pruebas de cada carpeta |
| `.claude-plugin/`, `.codex-plugin/`, `.agents/` | Los manifiestos, que están en la raíz porque la instalación los busca ahí |

Con `--plugin-dir`, la configuración de `/zcar` se guarda aparte de la del plugin instalado.

## Licencia

[MIT](LICENSE), excepto `images/knight-rider.png`, que se usa con permiso y sigue siendo propiedad del titular de sus derechos.

---

Proyecto no oficial hecho por fans, sin relación con los titulares de los derechos de *Knight Rider*, Anthropic ni OpenAI.
