# zcar-statusline para Codex CLI (experimental)

[한국어](README.md) | [English](README.en.md) | [日本語](README.ja.md) | [简体中文](README.zh.md) | **Español** | [Português](README.pt.md) | [Français](README.fr.md) | [Deutsch](README.de.md) | [Tiếng Việt](README.vi.md)

Un servidor MCP que muestra una luz en movimiento, la velocidad de tokens y los datos de la sesión en la línea de estado personalizada de Codex CLI.
En lugar del escáner también puedes poner un coche con el escáner en el morro, una hoguera o una vela.
Las líneas de estado personalizadas siguen siendo una función experimental de Codex, así que su interfaz puede cambiar.

| Coche `$zcar car` o `$zcar kitt` |
| :---: |
| ![Línea de estado de tres filas en Codex CLI con el coche y su escáner](../images/codex-car.png) |

## Instalación

Necesita Codex CLI 0.173 o posterior y Node.js 22.18 o posterior.

```
codex features enable tui_extensions_statusline
codex plugin marketplace add stepanowon/zcar-statusline
codex plugin add zcar-statusline@zcar-statusline
```

Reinicia Codex y elige `/statusline` → **Choose a status line provider** → **zcar statusline**.

### Actualización

Ejecuta esto desde una terminal y después cierra Codex y vuelve a iniciarlo. Tu configuración se conserva.

```
codex plugin marketplace upgrade zcar-statusline
codex plugin add zcar-statusline@zcar-statusline
```

## Configuración

Escribe `$zcar` en Codex, elige la skill zcar en la lista y añade después lo que quieras cambiar. Si no añades nada, la pantalla de configuración se abre en una ventana nueva: muévete con ↑/↓ y cambia con Espacio y ←/→; cada cambio se guarda al momento. La ventana solo se abre en Windows; en macOS y Linux se te da el comando para ejecutarlo en una terminal.

| Escribe | Qué hace |
| --- | --- |
| `$zcar` | Abre la pantalla de configuración en una ventana nueva |
| `$zcar owl`, `$zcar kitt` … | Elige la figura |
| `$zcar sign uno / dos` | Muestra tus propias palabras en el letrero, una o dos líneas |
| `$zcar model effort branch / context 5h week` | Elige los elementos |
| `$zcar color amber blue`, `$zcar color off` | Elige los dos colores de fondo, o ninguno |
| `$zcar off` | Quita todos los elementos |
| `$zcar default` | Restaura los elementos recomendados |

Una `/` empieza una línea nueva, y los cambios se ven en cosa de un segundo.

Es una skill porque un plugin de Codex no puede añadir un comando de barra como `/zcar`. El modelo ejecuta el comando de configuración por ti, así que gasta algunos tokens, y Codex puede pedir permiso para escribir su archivo de configuración fuera del espacio de trabajo.

| Elemento | Muestra |
| --- | --- |
| `model` | Modelo |
| `effort` | Nivel de razonamiento |
| `context` | Contexto usado y su proporción de la ventana |
| `branch` | Rama de Git |
| `diff` | Líneas añadidas y eliminadas desde el último commit |
| `5h` | Uso del límite de 5 horas |
| `5h-reset` | Tiempo hasta que se reinicie el límite de 5 horas |
| `5h-pace` | Adónde va el uso de 5 horas: el tiempo hasta que se agote, si es antes del reinicio, o si no el uso en el reinicio |
| `week` | Uso del límite semanal |
| `week-reset` | Tiempo hasta que se reinicie el límite semanal |
| `week-pace` | Adónde va el uso semanal, de la misma forma |
| `cwd` | Carpeta de trabajo |
| `tokens` | Tokens de entrada, salida y caché |
| `cache-hit` | Tasa de aciertos de caché |
| `duration` | Tiempo desde que se creó la conversación |
| `version` | Versión de Codex |

- Elementos: una `/` empieza una línea nueva, hasta cuatro líneas. Codex muestra como máximo tres filas de la línea de estado, así que los elementos de la tercera y la cuarta línea van después del coste. `off` muestra solo la luz, los tokens y el coste.
- Colores: dos colores distintos, u `off`. `cyan teal amber blue purple pink`
- Luz: `scanner` (predeterminado), `fire` (hoguera) o `candle` (vela). La hoguera y la vela ocupan las tres filas de la izquierda, los elementos las filas 1 y 2 de la derecha, y los tokens y el coste la fila 3. `wave` (olas), `rocket` (cohete), `penguin` (pingüino), `cat` (gato), `puppy` (cachorro), `owl` (búho), `coffee` (café), `fish` (acuario), `train` (tren), `sebae` / `bow` (reverencia de Año Nuevo), `hourglass` (reloj de arena), `volcano` (volcán), `ecg` (electrocardiograma), `battery` (batería), `weather` (tiempo), `sheep` (oveja roja): también ocupan las tres filas de la izquierda. `kitt` / `car` (un coche con el escáner en el morro) también ocupa las tres filas de la izquierda.
- `$zcar sign uno / dos`: muestra tus propias palabras en el letrero, en una o dos líneas de hasta 30 columnas cada una.
- Los elementos para los que Codex no envía valor se muestran como `0` o `--`.
- Si tu Git es anterior a 2.26, `diff` no se muestra: antes de leerlo, zcar lee la configuración de Git, y eso requiere Git 2.26 o posterior.
- Git no ejecuta nada que fije una carpeta. `branch` y `diff` ejecutan `git` en la carpeta de trabajo cada pocos segundos. Una carpeta que llega con su propio `.git`, como una extraída de un archivo comprimido, puede indicar en su configuración comandos que `git diff` ejecutaría: `core.fsmonitor`, o el `clean` o `process` de un filtro. zcar los desactiva. Los filtros de tu propia configuración de Git, como los de Git LFS, siguen funcionando; los cambios en archivos bajo un filtro que fija la carpeta se cuentan sin él, y los cambios dentro de submódulos no se cuentan. Corregido en 0.2.4. Desde 0.3.1, `git diff` tampoco descarga los objetos que falten desde un remoto que indique la carpeta, lo que podía ejecutar su `core.sshCommand`, y en Windows ya no se ejecuta en lugar de Git un `git.exe` que esté en la carpeta. Si usas una versión anterior, consigue la nueva como se indica arriba.

### Sin color

En un terminal con `NO_COLOR` definido, los elementos se separan con `|` en lugar de colores de fondo, y el brillo del escáner se dibuja con caracteres sombreados (`·░▒▓█`). Las demás luces se dibujan como arte ASCII; el escáner del coche usa el mismo sombreado.

## Diferencias con la versión de Claude Code

- Codex redibuja la línea de estado más o menos una vez por segundo, así que la luz no se desliza, sino que avanza cuatro celdas por segundo. Es un intervalo fijado por Codex y no se puede dibujar más a menudo. La velocidad es constante y la luz solo se mueve mientras se usan tokens. La hoguera y la vela también cambian de forma una vez por segundo.
- Codex muestra como máximo tres filas de la línea de estado, así que la hoguera y la vela, de cuatro filas, se dibujan con tres filas de alto.
- Los tokens por segundo se calculan a partir de cuánto creció el total en los últimos cinco segundos. Las lecturas de caché no se cuentan.
- `duration` se mide desde que se creó el hilo, así que un hilo reanudado muestra un tiempo largo.
- No hay `turns`, `week-opus`, `week-sonnet` ni `week-fable`. La pantalla de configuración se abre en su propia ventana, no dentro de Codex.
- El coste solo se muestra cuando Codex lo proporciona.
- La luz se vuelve violeta cuando el contexto llega al 85% de la ventana, porque Codex no indica cuándo compacta. Los colores de una respuesta pendiente, una herramienta en ejecución y un turno terminado solo están en la versión de Claude Code. Por la misma razón, el estado de la sesión, siempre visible antes de `tok/s`, solo muestra `ctx full`, `working` e `idle`.

## Desarrollo

```
node --test codex/tests/check.mjs          # pruebas
npm --prefix codex install                 # instala el comprobador de tipos (una vez)
npm --prefix codex run types               # comprobación de tipos
codex plugin marketplace add ./            # añade tu clon como marketplace
codex plugin add zcar-statusline@zcar-statusline
```

Al instalar, los archivos se copian a la caché de Codex, así que después de un cambio sube la versión en `.codex-plugin/plugin.json` y vuelve a instalar.

## Desinstalación

Elige otro proveedor en `/statusline` y luego ejecuta:

```
codex plugin remove zcar-statusline@zcar-statusline
codex plugin marketplace remove zcar-statusline
```

`~/.codex/zcar.json` se queda; bórralo si ya no lo necesitas.
