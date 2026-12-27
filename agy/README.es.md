# zcar-statusline para Antigravity CLI (experimental)

[한국어](README.md) | [English](README.en.md) | [日本語](README.ja.md) | [简体中文](README.zh.md) | **Español** | [Português](README.pt.md) | [Français](README.fr.md) | [Deutsch](README.de.md) | [Tiếng Việt](README.vi.md)

Muestra una figura que se mueve mientras se usan tokens, la velocidad de tokens y los datos de la sesión en cuatro filas de la línea de estado de Antigravity CLI (`agy`). Aún es experimental y puede cambiar.

```
         ZZZ    Gemini Helium (High)  effort high
 ▄     ▄        ctx 0/1.05M 0%  week 13%
 █▂▂█▂▂██▄█▄▄   ~/project  git main
 ▀██▄███▄▄▄▄▄▀  idle           0 tok/s  total 0 tok  v1.6.4
```

## Instalación

Necesita Antigravity CLI 1.6.2 o posterior (probado en 1.6.4), Node.js 22.18 o posterior y Git.

Clona el repositorio e instala la skill `/zcar`.

```
git clone https://github.com/stepanowon/zcar-statusline.git
node zcar-statusline/agy/zcar.mjs install
```

Después, en `agy`, configura la línea de estado y recarga las skills.

```
/statusline node "<ruta absoluta>/agy/statusline.mjs"
/skills reload
```

Escribe la ruta completa, sin `~`. Si mueves el repositorio, repite ambos pasos.

Para obtener una versión nueva, ejecuta `git pull` en el repositorio y vuelve a ejecutar `install`.

## Configuración

| Escribe | Qué hace |
| --- | --- |
| `/zcar` | Abre la pantalla de configuración en una ventana nueva |
| `/zcar cat`, `/zcar kitt` … | Elige la figura |
| `/zcar sign uno / dos` | Muestra tus propias palabras en el letrero, una o dos líneas |
| `/zcar model effort / context week` | Elige los elementos. Una `/` empieza una línea nueva, hasta cuatro; la cuarta va después del coste |
| `/zcar color amber blue`, `/zcar color off` | Elige los dos colores de fondo, o ninguno |
| `/zcar off` | Quita todos los elementos |
| `/zcar default` | Restaura todos los valores predeterminados |

Figuras: `scanner` `kitt` (`car`) `fire` `candle` `wave` `rocket` `penguin` `cat` `puppy` `owl` `coffee` `fish` `train` `sign`. La predeterminada es `cat`.

| Elemento | Muestra |
| --- | --- |
| `model` | Modelo |
| `effort` | Nivel de razonamiento |
| `context` | Contexto usado y su proporción de la ventana |
| `branch` | Rama de Git |
| `diff` | Líneas añadidas y eliminadas desde el último commit |
| `week` | Uso del límite semanal |
| `week-reset` | Tiempo hasta que se reinicie el límite semanal |
| `week-pace` | Hacia dónde va el uso semanal: el tiempo hasta agotarse, si es antes del reinicio; si no, el uso al reiniciarse |
| `cwd` | Carpeta de trabajo |
| `cache-hit` | Tasa de aciertos de caché |
| `version` | Versión de Antigravity CLI |

`/zcar` es una skill: el modelo ejecuta el comando de configuración por ti, así que gasta algunos tokens y `agy` puede pedir permiso. La configuración se guarda en `~/.gemini/antigravity-cli/zcar.json` y se ve la próxima vez que se actualiza la línea de estado.

### La pantalla de configuración

Si la abres desde una terminal, no usa ningún modelo. La ventana nueva solo se abre sola en Windows, así que usa este comando en macOS y Linux.

```
node "<ruta absoluta>/agy/zcar.mjs" ui
```

| Tecla | Qué hace |
| --- | --- |
| ↑ ↓ | Moverse |
| Space | Cambiar un elemento de línea (no → 1 → 2 → 3 → 4), pulsar un botón, escribir el letrero |
| ← → | Cambiar la figura y los colores, reordenar un elemento |
| Esc | Cerrar |

Cada cambio se guarda al momento. Las cifras de la vista previa son ejemplos.

## Diferencias con la versión de Claude Code

- `agy` solo actualiza la línea de estado cuando cambia su estado y no tiene ningún ajuste para hacerlo a intervalos. La figura toma la siguiente pose en cada actualización y entre medias se queda quieta. Las palabras del letrero no se mueven, para que nunca se detengan cortadas.
- `tok/s` cuenta solo los tokens de salida añadidos en los últimos cinco segundos. `total` es la suma de los totales de entrada y salida que envía `agy`.
- El límite semanal solo aparece con un modelo Gemini. No hay límite de 5 horas, `tokens`, `duration` ni `turns`.
- La figura cambia de color mientras se ejecuta una herramienta, mientras espera un permiso y cuando el contexto está lleno (el letrero no).
- En una terminal estrecha se omiten los elementos que no caben y la figura. Con `NO_COLOR` se dibuja sin color.

La pose de la figura, el número de tokens de salida, los datos de Git y la ruta de la carpeta de trabajo se guardan en `~/.cache/zcar-statusline/agy`. La dirección de correo que `agy` también envía no se guarda.

## Desarrollo

```
node --test agy/tests/check.mjs
node --test pane/tests/check.mjs
npm --prefix codex install
codex/node_modules/.bin/tsc -p agy
```

## Desinstalación

Ejecuta `/statusline delete` en `agy` y borra:

- `~/.gemini/config/skills/zcar`
- `~/.gemini/antigravity-cli/zcar.json`
- `~/.cache/zcar-statusline/agy`
