# zcar-statusline

[한국어](README.md) | [English](README.en.md) | [日本語](README.ja.md) | [简体中文](README.zh.md) | **Español** | [Português](README.pt.md) | [Français](README.fr.md) | [Deutsch](README.de.md) | [Tiếng Việt](README.vi.md)

<a href="https://namu.wiki/w/%EC%A0%84%EA%B2%A9%20Z%20%EC%9E%91%EC%A0%84"><img src="images/knight-rider.png" alt="David Hasselhoff sentado en el capó de KITT con el pulgar en alto (enlaza a Namuwiki, en coreano)" width="270" align="left" hspace="12"></a>
Un plugin que pone el ojo rojo de KITT, de *El coche fantástico* (*Knight Rider*), en la línea de estado de Claude Code.
Cuantos más tokens usas, más rápido se mueve la luz de un lado a otro; junto a ella aparecen el total de tokens y el coste de la sesión.
Al principio aparece un coche con el escáner en el morro. En su lugar puedes [elegir](#elegir-la-luz) el escáner solo, una hoguera, una vela, un gato que teclea, un pingüino que se balancea, olas, un cohete o un letrero con tu propio texto.
También puedes mostrar el modelo, el contexto, Git, los límites de uso y más, así que no necesitas otra herramienta para la línea de estado.

<br clear="left"><br>

En la aplicación de escritorio, una escena a juego con tu luz aparece [detrás de la conversación](#fondo-de-la-conversación) y se mueve mientras Claude trabaja. `/zcar backdrop` la apaga y la enciende.

![Captura de la aplicación de escritorio de Claude: una carretera del desierto al anochecer detrás de la conversación, un coche negro con una luz roja abajo a la derecha y la línea de estado encima del prompt](images/desktop.webp)

Instálalo en Claude Code con el comando siguiente. Los requisitos y otras formas de instalarlo están en [Instalación](#instalación).

```
/plugin install zcar-statusline --marketplace stepanowon/zcar-statusline
```

- [Vista previa](#vista-previa): [Fondo de la conversación](#fondo-de-la-conversación) · [Luces de la línea de estado](#luces-de-la-línea-de-estado) · [Efecto encima del prompt](#efecto-encima-del-prompt)
- [Instalación](#instalación)
- [Configuración](#configuración)
- [Cómo leer la pantalla](#cómo-leer-la-pantalla)
- [Uso en Codex CLI (experimental)](#uso-en-codex-cli-experimental)
- [Uso en Antigravity CLI (experimental)](#uso-en-antigravity-cli-experimental)
- [Actualización y desinstalación](#actualización-y-desinstalación)
- [Conviene saber](#conviene-saber)

## Vista previa

### Fondo de la conversación

![Animación en la que los 20 fondos pasan uno a uno, cada uno con su comando](images/backdrops.webp)

<h3><details>
<summary>Ver todos</summary>

![Los fondos de las 20 luces: una luz roja bajo una ciudad, un coche negro en una carretera del desierto, una hoguera, velas, delfines junto a un faro, un cohete, pingüinos, un gato en un tejado, un cachorro, un búho, una taza de café, peces, un tren de vapor, un niño y una niña que se inclinan en el patio de una casa coreana, un reloj de arena en un desierto a la luz de la luna, dinosaurios que miran un volcán en erupción, un oso de peluche dormido en el hospital junto a su monitor cardíaco, un robot que dormita junto a una gran batería, una rana con paraguas en la tormenta, y un letrero](images/backdrops.png)

</details></h3>

<br>

En la pestaña Code de la aplicación de escritorio, detrás de la conversación aparece una escena en movimiento a juego con tu luz. La hoguera arde junto a una tienda en un bosque de noche, la pecera se convierte en el mar, el tren cruza un viaducto en las montañas y el letrero muestra tus propias palabras. La escena cambia junto con la luz. Solo se mueve mientras la sesión trabaja: unos segundos después de terminar se detiene, y con el siguiente trabajo continúa desde ahí.

Al principio la escena está activada, y `/zcar backdrop` la desactiva y la vuelve a activar, como recuerda la esquina superior derecha de la escena. El efecto de la terminal queda como está. Tu elección se mantiene en las sesiones siguientes. No aparece en una terminal ni en VS Code.

Todas las escenas son oscuras, así que la aplicación se ve en modo oscuro mientras hay una. La aplicación solo tiene un tema a la vez, por lo que el fondo sustituye al de otro plugin. Ese tema vuelve en una sesión nueva después de desactivar el fondo con `/zcar backdrop off`.

### Luces de la línea de estado

Son los dibujos que aparecen en la línea de estado. Cómo se mueve cada uno en cada estado se explica en [Elegir la luz](#elegir-la-luz).

| Predeterminado · Coche `/zcar car` o `/zcar kitt` |
| :---: |
| ![Animación: la luz del morro de un coche va de un lado a otro y se apaga cuando termina el trabajo](images/kitt.gif) |
| **Escáner `/zcar scanner`** |
| ![Animación: la luz roja se mueve de un lado a otro, se acelera al usar más tokens y se apaga cuando termina el trabajo](images/scanner.gif) |

| Hoguera<br>`/zcar fire` | Vela<br>`/zcar candle` | Olas<br>`/zcar wave` | Cohete<br>`/zcar rocket` |
| :---: | :---: | :---: | :---: |
| ![Animación: una hoguera arde sobre los troncos y se reduce a brasas cuando termina el trabajo](images/campfire.gif) | ![Animación: una vela titila y se apaga cuando termina el trabajo, dejando la mecha al rojo](images/candle.gif) | ![Animación: en un mar en calma se levantan olas que se apaciguan cuando termina el trabajo](images/wave.gif) | ![Animación: un cohete despega de su plataforma con una llama y aterriza cuando termina el trabajo](images/rocket.gif) |
| **Pingüino**<br>`/zcar penguin` | **Gato**<br>`/zcar cat` | **Cachorro**<br>`/zcar puppy` | **Búho**<br>`/zcar owl` |
| ![Animación: un pingüino camina balanceándose sobre el hielo y se queda en el centro cuando termina el trabajo](images/penguin.gif) | ![Animación: un gato dormido se despierta para teclear y vuelve a dormirse cuando termina el trabajo](images/cat.gif) | ![Animación: un cachorro dormido junto a su pelota se despierta para correr tras ella y vuelve a dormirse cuando termina el trabajo](images/puppy.gif) | ![Animación: un búho dormido en su rama se despierta para mirar a su alrededor y vuelve a dormirse cuando termina el trabajo](images/owl.gif) |
| **Café**<br>`/zcar coffee` | **Acuario**<br>`/zcar fish` | **Tren**<br>`/zcar train` | **Letrero**<br>`/zcar sign` |
| ![Animación: un café frío empieza a humear, se desborda y se calma cuando termina el trabajo](images/coffee.gif) | ![Animación: un pez deja la arena para nadar y vuelve al fondo cuando termina el trabajo](images/fish.gif) | ![Animación: un tren de vapor arranca echando humo y se detiene cuando termina el trabajo](images/train.gif) | ![Animación: dos líneas de tu propio texto pasan por un letrero hacia abajo, arriba, la izquierda y la derecha](images/sign.gif) |
| **Reloj de arena**<br>`/zcar hourglass` | **Volcán**<br>`/zcar volcano` | **Electrocardiograma**<br>`/zcar ecg` | **Batería**<br>`/zcar battery` |
| ![Animación: la arena de un reloj cae, luego más rápido, y la de arriba se vuelve roja cuando queda poca](images/hourglass.gif) | ![Animación: un volcán echa humo, la lava sube, entra en erupción, se desborda y se calma](images/volcano.gif) | ![Animación: un corazón late junto a su trazo, luego más rápido, y la línea se aplana al terminar el trabajo](images/ecg.gif) | ![Animación: las celdas de una batería brillan una tras otra, cae un rayo y la carga baja y se vuelve roja](images/battery.gif) |
| **Tiempo**<br>`/zcar weather` | | | |
| ![Animación: el sol da paso a nubes y lluvia, luego a una tormenta, y el cielo se vuelve rojo al agotarse el límite](images/weather.gif) | | | |

### Efecto encima del prompt

La figura de tu luz sale encima del prompt y cada una se mueve a su manera. El coche pasa a toda velocidad y salta, el gato acecha un ovillo, el cachorro corre tras una pelota que bota y el pingüino entra balanceándose y se desliza sobre la barriga. El cohete vuela entre las estrellas, el tren pasa echando humo, los delfines saltan de las olas y una llama enciende las velas una a una. El búho llega volando, mira a su alrededor desde una rama y se va volando. El reloj de arena entra rodando, se queda en el centro hasta que cae toda la arena y se va rodando. El volcán se llena de lava hasta entrar en erupción, lanza rocas por el suelo, deja correr la lava y vuelve a calmarse. El electrocardiograma cruza la pantalla y dibuja por el camino un corazón, que se llena y empieza a latir. La batería se carga por un cable, suelta chispas al llenarse y enciende una a una las bombillas de los lados. El tiempo pasa del sol a la lluvia y a la tormenta, y termina con un arcoíris.

![Animación de un coche dibujado con puntos que va y viene encima del prompt y salta, con Toggle Effect : /zcar effect debajo a la derecha](images/effect.gif)

![Animación de un búho dibujado con puntos que llega volando encima del prompt, mira a su alrededor desde una rama y se va volando](images/effect-owl.gif)

![Animación de un reloj de arena dibujado con puntos que entra rodando, deja caer toda su arena y se va rodando](images/effect-hourglass.gif)

![Animación de un volcán dibujado con puntos que entra en erupción, lanza rocas, deja correr la lava por el suelo y se calma](images/effect-volcano.gif)

![Animación de un electrocardiograma dibujado con puntos que cruza la pantalla, dibuja un corazón y lo hace latir](images/effect-ecg.gif)

![Animación de una batería dibujada con puntos que se carga, suelta chispas y enciende las bombillas de los lados](images/effect-battery.gif)

![Animación del tiempo dibujado con puntos: sol, nubes, tormenta y después un arcoíris](images/effect-weather.gif)

Las figuras se mueven a velocidad constante, sin importar cuántos tokens se usen, y cambian junto con la luz. Al principio está activado; `/zcar effect` lo desactiva y lo vuelve a activar, como indica también la línea bajo la figura. El [fondo](#fondo-de-la-conversación) se activa y desactiva por separado. Las figuras se dibujan con puntos, como las luces de la línea de estado, y en una terminal sin color como siluetas, con los ojos, las ventanas y otros detalles en hueco. Ocupan hasta ocho filas, incluida esa línea, y no aparecen con menos de seis. Solo aparece en una terminal y no tiene botón en el panel.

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

Reinicia las sesiones de Claude Code que ya estuvieran abiertas. Si ya lo tienes instalado, consulta [Actualizar desde una versión anterior](#actualizar-desde-una-versión-anterior).

## Configuración

### Elegir elementos en el panel

Escribe `/zcar` en Claude Code para abrir el panel de configuración. Los cambios se ven al instante en la línea de estado y se conservan en las sesiones siguientes.

| Tecla | Acción |
| --- | --- |
| ↑ ↓ o Tab | Moverse entre los elementos |
| Espacio | Cambiar el elemento seleccionado: `apagado → línea 1 → línea 2 → línea 3 → línea 4` |
| ← → | Adelantar o atrasar el elemento seleccionado en su línea (en los botones: moverse entre ellos) |
| Esc | Cerrar el panel |

`[1]` a `[4]` delante de un elemento indican su línea; `[ ]` significa que está apagado. A los botones de arriba también se llega con las flechas y se pulsan con Espacio. El panel muestra este orden en la parte superior y, debajo de los botones, un enlace para dar una estrella al repositorio en GitHub. Si has iniciado sesión en GitHub CLI (`gh`), al abrir el panel se comprueba si ya le diste una estrella y, si no, aparece el botón `★ Dar una estrella en GitHub` en lugar del enlace. La estrella solo se añade cuando pulsas ese botón.

| Botón | Acción |
| --- | --- |
| `Sugeridos` | Usar los elementos sugeridos |
| `Apagar los añadidos` | Apagar todos los elementos añadidos (tu propio `statusLine` se mantiene) |
| `Ocultar tu línea de estado` / `Mostrar tu línea de estado` | Ocultar o mostrar la salida de tu propio `statusLine` |
| `Colores: …` | Cambiar los dos colores que se alternan en los elementos |
| `Luz: …` | Recorrer `kitt → fire → candle → wave → rocket → penguin → cat → puppy → owl → coffee → fish → train → sebae → hourglass → volcano → ecg → battery → weather → sign → scanner` |
| `Avisar al terminar (1 min+): …` | Activar / desactivar el aviso al terminar un trabajo largo |
| `Idioma: …` | Recorrer `auto` (el idioma del sistema) y los nueve idiomas |

### Definir elementos con un comando

Los elementos se muestran en el orden en que los escribes. Una `/` empieza una línea nueva, hasta un máximo de cuatro. Los elementos de la línea 4 van a continuación de `tok/s`, `total` y el coste, en la última fila. Para dejar líneas vacías, escribe solo las barras, como en `/zcar model / / / cwd duration`. Una terminal estrecha corta la fila por la derecha.

```
/zcar model effort branch diff / context 5h 5h-reset week
```

| Comando | Acción |
| --- | --- |
| `/zcar` | Abrir el panel de configuración |
| `/zcar <elemento> … / <elemento> …` | Mostrar solo estos elementos, en este orden |
| `/zcar default` | Usar los elementos sugeridos |
| `/zcar off` | Apagar todos los elementos añadidos (el escáner, la hoguera o la vela se mantienen) |
| `/zcar <luz>` | Cambiar a una luz de la tabla de [Elegir la luz](#elegir-la-luz) (p. ej., `/zcar fire`) |
| `/zcar sign uno / dos` | Mostrar tu propio texto en un letrero |
| `/zcar effect` / `/zcar effect on` / `/zcar effect off` | Sacar la figura de la luz encima del prompt / guardarla |
| `/zcar backdrop` / `/zcar backdrop on` / `/zcar backdrop off` | Mostrar la escena de la luz detrás de la conversación / ocultarla |
| `/zcar color <color> <color>` | Definir los dos colores que se alternan en los elementos |
| `/zcar color off` | Desactivar los colores de los elementos |
| `/zcar lang <idioma>` | Cambiar el idioma de la configuración |
| `/zcar lang auto` | Seguir el idioma del sistema |
| `/zcar notify on` / `/zcar notify off` | Avisar, o no, cuando termina un trabajo de un minuto o más (desactivado por defecto) |

Con `/zcar notify on`, al terminar un trabajo de un minuto o más aparece un aviso emergente y se envía una notificación por el canal configurado en Claude Code (`preferredNotifChannel`). Según la terminal y la configuración, será una notificación de escritorio o un timbre; si la terminal no admite ninguno, solo aparece el aviso emergente. El tiempo incluye la espera de tu respuesta.

Un elemento activado en el panel se añade al final de su línea y se cambia de sitio con ← →. Para fijar todo el orden de una vez, el comando es más cómodo.

### Elegir la luz

Recién instalado aparece el coche, en las cuatro filas de la izquierda. `/zcar fire` enciende una hoguera en las cuatro filas de la izquierda, en lugar del coche. Tus elementos van a su lado, en las filas 1 a 3, y el estado de la sesión, `tok/s`, el total y el coste, en la fila 4, seguidos de los elementos de la línea 4. `/zcar candle` enciende una vela, de más o menos la mitad de ancho. `/zcar scanner` muestra solo el escáner en la última fila, y `/zcar kitt` vuelve al coche. El botón `Luz` del panel también lo cambia.

| Luz | En reposo | Al trabajar | Con muchos tokens |
| --- | --- | --- | --- |
| Coche `/zcar kitt` o `/zcar car` | Parado, con la luz apagada | La luz del morro va de un lado a otro | Una luz más rápida |
| Escáner `/zcar scanner` | Con la luz apagada | La luz va de un lado a otro | Una luz más rápida |
| Hoguera `/zcar fire` | Troncos y brasas | Arde | Llamas más altas y vivas |
| Vela `/zcar candle` | Una mecha al rojo | Titila | Una llama más alta y viva |
| Olas `/zcar wave` | Mar en calma | Hay oleaje | Olas más altas, rápidas y espumosas |
| Cohete `/zcar rocket` | Espera en su plataforma | Vuela | Una llama más larga |
| Pingüino `/zcar penguin` | De pie en el centro del hielo | Camina balanceándose de un lado a otro | Aletea y nieva más |
| Gato `/zcar cat` | Duerme | Teclea | Teclea más rápido, con la cola en alto |
| Cachorro `/zcar puppy` | Duerme junto a su pelota | Corre tras la pelota que bota | Saca la lengua y la pelota bota más alto |
| Búho `/zcar owl` | Duerme en su rama | Gira la cabeza y mira a su alrededor | Abre mucho los ojos y bate las alas |
| Café `/zcar coffee` | Café frío en su vaso | Humea | Hierve y se desborda |
| Acuario `/zcar fish` | El pez descansa en la arena | Nada de un lado a otro | Nada más rápido, con más burbujas |
| Tren `/zcar train` | Espera en el andén | Avanza echando humo | Va más rápido, con una estela de humo más larga |
| Reloj de arena `/zcar hourglass` | La arena está quieta; la de arriba es lo que queda del límite de 5 h | La arena cae | Cae más rápido y saltan granos |
| Volcán `/zcar volcano` | Solo echa humo; la lava de dentro es el contexto usado | La lava hierve y salpica desde el cráter | Entra en erupción y la lava baja por las laderas |
| Electrocardiograma `/zcar ecg` | Una línea plana | El corazón late y pasan latidos regulares | Los latidos se juntan y crecen; los de hace un momento aún se ven |
| Batería `/zcar battery` | Luz tenue; la carga es el contexto que queda | Las celdas brillan una tras otra | Cae un rayo y las celdas parpadean deprisa |
| Tiempo `/zcar weather` | Sol en un cielo despejado; su color es lo que queda del límite de 5 horas | Pasan nubes y llueve | Una tormenta con rayos |

`/zcar sign Hoy se publica / sin errores` pone tu propio texto en un letrero. Al trabajar, las dos líneas pasan juntas hacia abajo, arriba, la izquierda y la derecha, con una pausa en el centro; en reposo se quedan allí. Usan los dos colores de los elementos y, a diferencia de las otras luces, no cambian de color según el estado. Cada línea admite hasta 30 columnas, y basta con una sola. `/zcar sign` vuelve a mostrar el texto guardado.

Para dos líneas, escribe el texto después de `sign` y pon una `/`, con un espacio a cada lado, donde quieras cambiar de línea.

```
/zcar sign Hoy se publica / sin errores
```

La coma no separa las líneas, sino que aparece en el texto, y no hacen falta comillas. Sin `sign`, el texto se lee como nombres de elementos y da un error.

- La salida de tu propio `statusLine` va arriba, a la derecha del dibujo, y los elementos ocupan las filas que quedan.
- Si hay menos de cuatro filas libres, el dibujo se hace más pequeño.
- En Codex CLI se elige con `$zcar`. Codex muestra como máximo tres filas de la línea de estado, así que allí el dibujo mide tres filas de alto.
- En Antigravity CLI se elige con `/zcar`. Mide cuatro filas de alto, como en Claude Code.

### Elementos disponibles

| Nombre | Muestra | Ejemplo |
| --- | --- | --- |
| `model` | Modelo | `Opus 5.5` |
| `effort` | Esfuerzo de razonamiento (thinking effort) | `effort high` |
| `context` | Contexto usado, en tokens y porcentaje | `ctx 230.0k/1M 23%` |
| `branch` | Rama de Git | `git main` |
| `diff` | Cambios sin confirmar (archivos con seguimiento) | `+81 -45` |
| `5h` / `5h-reset` | Uso del bloque de 5 horas / tiempo hasta que se reinicia | `5h 7%` / `5h reset 1h 28m` |
| `week` / `week-reset` | Uso semanal / tiempo hasta que se reinicia | `week 5%` / `week reset 3d 4h` |
| `5h-pace` / `week-pace` | Adónde va el uso al ritmo mantenido desde que empezó el periodo: el tiempo hasta que se agote, si eso ocurre antes del reinicio, o si no el uso en el reinicio (`--` en el primer 5% del periodo) | `5h pace ~64%` / `5h pace out in 1h 20m` |
| `week-opus` / `week-sonnet` / `week-fable` | Uso semanal de un solo modelo | `week opus 12%` |
| `cwd` | Directorio de trabajo | `~/app` |
| `tokens` | Tokens de la sesión: entrada (con escrituras en caché) / salida / lecturas de caché | `in 5.2k out 613 cached 39.8k` |
| `cache-hit` | Parte de la entrada que se leyó de la caché | `cache hit 93%` |
| `duration` | Tiempo desde que empezó la sesión | `session 1h 5m` |
| `turns` | Prompts enviados | `prompts 12` |
| `version` | Versión de Claude Code | `v2.1.348` |

Los elementos sugeridos son `model effort branch diff cwd / context 5h 5h-reset week week-reset`.

El uso se pone amarillo al 60 % y rojo al 85 %. Los valores se actualizan en torno a cada solicitud y cada 10 segundos; el uso semanal de cada modelo se consulta como máximo una vez cada 5 minutos.

Si un valor muestra `--` o falta un elemento, consulta [los motivos](#si-un-elemento-muestra----o-no-aparece).

### Colores de los elementos

Elige dos colores y los elementos los alternan como fondo, cada uno con un color de texto adecuado, en lugar de los separadores `|`. Los `tok/s`, el `total` y el coste de la última línea también los usan. El valor predeterminado es `amber + blue`; las configuraciones sin colores guardadas por una versión anterior los mantienen desactivados. Cada pulsación del botón `Colores` del panel pasa a la siguiente pareja:

`amber + blue → cyan + pink → teal + purple → amber + purple → teal + pink → cyan + purple → off → amber + blue`

El comando acepta dos colores cualesquiera. Se distinguen mejor si uno es de los fondos claros con texto oscuro (`cyan`, `teal`, `amber`) y el otro de los fondos intensos con texto claro (`blue`, `purple`, `pink`).

```
/zcar color teal pink
```

Los avisos de uso (amarillo, rojo) y el verde y el rojo de `diff` se mantienen como color del texto, en un tono adecuado a cada fondo. Las terminales con `NO_COLOR` definido no muestran colores en los elementos.

### Idioma

El panel de configuración, la descripción y las respuestas de `/zcar` y el aviso de nueva versión usan el idioma del sistema, o el inglés si no está disponible. Para elegirlo tú, escribe por ejemplo `/zcar lang es`. Los idiomas son `en`, `ko`, `ja`, `zh`, `es`, `pt`, `fr`, `de`, `vi`; `/zcar lang` sin más muestra el actual. Las etiquetas cortas de la línea de estado (`ctx`, `5h reset`, etc.) y los nombres que escribes después de `/zcar` están en inglés en todos los idiomas.

## Cómo leer la pantalla

![Línea de estado con el modelo, el esfuerzo, Git, el contexto, los límites de uso y el desglose de tokens en tres líneas con colores de fondo, junto a un coche con el escáner en el morro y encima del estado de la sesión, los tokens por segundo, el total de tokens y el coste](images/color-snapshot.png)

| Indicador | Significado |
| --- | --- |
| Coche, escáner | Se mueve más rápido cuantos más tokens se usaron en los últimos 5 segundos. Se frena y se apaga cuando termina el trabajo. |
| Hoguera, vela | Arde más alta y más viva cuantos más tokens se usaron en los últimos 5 segundos. Se va apagando cuando termina el trabajo. |
| `working` | Lo que hace la sesión ahora. Aparece siempre antes de `tok/s`, sean cuales sean los elementos elegidos. |
| `1.2k tok/s` | Media de tokens por segundo en los últimos 5 segundos; `0 tok/s` en reposo |
| `total 2.73M tok` | Todos los tokens usados en esta sesión |
| `~$3.41` | Coste estimado de esta sesión, la misma cifra que `/cost` |

En una terminal donde la variable de entorno `NO_COLOR` desactiva el color, el brillo del escáner se dibuja con caracteres sombreados (`·░▒▓█`) y las demás luces como arte ASCII; el escáner del coche usa el mismo sombreado.

![Línea de estado sin color, con el coche dibujado con líneas y su luz con caracteres sombreados](images/no-color-snapshot.png)

![Animación del coche, el escáner, la hoguera, la vela, la ola, el cohete, el pingüino, el gato, el cachorro, el búho, el café, el acuario y el tren dibujados sin color, que se mueven durante el trabajo y se detienen al terminar](images/no-color-lights.gif)

### Velocidad del escáner e intensidad del fuego

| Media en 5 segundos | Velocidad del escáner | Intensidad de la hoguera o la vela |
| --- | --- | --- |
| 0 tok/s (trabajando, por ejemplo al ejecutar una herramienta) | 4 celdas por segundo | 75 % |
| 60 tok/s | unas 23 celdas por segundo | alrededor del 87 % |
| 700 tok/s | unas 35 celdas por segundo | alrededor del 94 % |
| 5000 tok/s o más | 44 celdas por segundo (velocidad máxima) | 100 % |

### Colores de la luz

El escáner, la hoguera y la vela cambian de color para indicar qué está haciendo Claude. Si se cumplen varios casos, gana el que está más arriba en la tabla.

| Color | Cuándo |
| --- | --- |
| Ámbar, parpadeando | Algo espera tu respuesta: una solicitud de permiso, una pregunta o un diálogo. Parpadea durante un minuto y luego se queda encendido. |
| Violeta | El contexto ha llegado al punto en que se ejecuta la compactación automática (auto-compact), o al 85% de la ventana si está desactivada. |
| Cian | Se está ejecutando una herramienta. |
| Verde | Acaba de terminar un turno (durante 2,5 segundos). |
| Rosa | Se ha usado el 90% del límite de 5 horas, o se agotará en menos de 30 minutos al ritmo medio actual. |
| Los colores propios de la luz | En cualquier otro caso. |

Aunque no se esté ejecutando nada, el escáner se queda encendido para mostrar el color, y las brasas de la hoguera o la mecha de la vela lo toman. Con `NO_COLOR` definido, el escáner lo indica quedándose quieto, sin el color.

El estado de la sesión, antes de `tok/s`, dice lo mismo con palabras: en el orden de la tabla, `waiting`, `ctx full`, `tool`, `done` y `5h low`; en los demás casos, `working` mientras trabaja o `idle` en reposo. Así también ves el estado junto al letrero, cuyos colores no cambian, y en una terminal con `NO_COLOR`. `tool` y su color permanecen un segundo después de terminar una herramienta, para que no parpadeen con herramientas breves seguidas.

Cuando el contexto está lleno o supera el 90% de la ventana, o queda poco del límite de 5 horas, también cambia el dibujo: el coche enciende las luces de emergencia intermitentes, la vela se acorta y el cohete enciende el testigo de combustible con la llama débil. Al café le queda solo un sorbo, el acuario pierde agua y junto al tren parpadea una señal roja. En reposo las luces quedan fijas. Las demás luces solo avisan con el color y las palabras. En el reloj de arena, la arena de arriba se vuelve roja cuando queda el 15 % o menos del límite de 5 horas. En el volcán, la lava se desborda por las laderas, también en reposo, cuando se usa el 90 % o más de la ventana de contexto. La batería se vuelve ámbar cuando queda el 30 % o menos de la ventana de contexto, y roja con el 10 %. El cielo del tiempo pasa de azul a naranja y a rojo a medida que se gasta el límite de 5 horas.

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

### Si un elemento muestra `--` o no aparece

- **Todavía no se conoce su valor.** El elemento ocupa su lugar con un valor inicial: `0` para lo que se cuenta y `--` para lo que aún no se puede saber. `context` se rellena tras la primera respuesta. `effort` empieza con el nivel que tengas configurado o con el último que usó ese modelo; si no hay ninguno, se rellena tras la primera solicitud.
- **No hay espacio.** La línea de estado tiene cinco filas en total. Si tu propio `statusLine` ocupa tres, solo cabe una línea además del escáner, y las últimas líneas son las primeras en ocultarse. `Ocultar tu línea de estado` en el panel libera espacio.
- **El modelo no tiene un límite propio.** `week-opus`, `week-sonnet` y `week-fable` se quedan en `--` si tu cuenta no tiene un límite semanal para ese modelo.
- **No usas una suscripción.** Los elementos `5h` y `week` se quedan en `--` si no has iniciado sesión con una suscripción de claude.ai.
- **Tu Git es anterior a 2.26.** `diff` no se muestra: antes de leerlo, zcar lee la configuración de Git, y eso requiere Git 2.26 o posterior.

## Uso en Codex CLI (experimental)

El mismo repositorio también se instala como plugin de Codex CLI. Las líneas de estado personalizadas siguen siendo una función experimental de Codex y pueden cambiar.
Se necesita Codex CLI 0.173 o posterior y Node.js 22.18 o posterior.

```
codex features enable tui_extensions_statusline
codex plugin marketplace add stepanowon/zcar-statusline
codex plugin add zcar-statusline@zcar-statusline
```

Reinicia Codex y elige `/statusline` → **Choose a status line provider** → **zcar statusline**.

Envía solo `$zcar` para abrir la pantalla de configuración en una ventana nueva (Windows), o escribe el cambio a continuación, como `$zcar owl`.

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
- Luz: `scanner` (predeterminado), `kitt` / `car` (coche), `fire`, `candle`, `wave` (olas), `rocket` (cohete), `penguin` (pingüino), `cat` (gato), `puppy` (cachorro), `owl` (búho), `coffee` (café), `fish` (acuario), `train` (tren), `hourglass` (reloj de arena), `volcano` (volcán), `ecg` (electrocardiograma), `battery` (batería), `weather` (tiempo) o `sign` (letrero)
- `$zcar sign uno / dos`: muestra tus propias palabras en el letrero, en una o dos líneas de hasta 30 columnas cada una.
- Los elementos para los que Codex no envía ningún valor muestran `0` o `--`.

| Coche `$zcar car` o `$zcar kitt` |
| :---: |
| ![Línea de estado de tres filas en Codex CLI con el coche y su escáner](images/codex-car.png) |

Codex redibuja la línea de estado solo una vez por segundo, así que la luz del escáner avanza a saltos y a una única velocidad mientras se usan tokens, y la hoguera y la vela cambian de forma una vez por segundo. Solo se muestran tres filas, por lo que los elementos de la tercera y la cuarta línea van después del coste. Los detalles y la forma de desinstalarlo están en [codex/README.es.md](codex/README.es.md).

### Actualización

Ejecuta esto desde una terminal y después cierra Codex y vuelve a iniciarlo. Tu configuración se conserva.

```
codex plugin marketplace upgrade zcar-statusline
codex plugin add zcar-statusline@zcar-statusline
```

## Uso en Antigravity CLI (experimental)

Las mismas figuras y elementos se pueden mostrar en cuatro filas de la línea de estado de Antigravity CLI (`agy`). Aún es experimental.

Necesita Antigravity CLI 1.6.2 o posterior (probado en 1.6.4), Node.js 22.18 o posterior y Git.

Instala el plugin desde una terminal.

```
agy plugin install https://github.com/stepanowon/zcar-statusline
```

Después vuelve a iniciar `agy` y activa la línea de estado. Hace falta una sola vez, porque un plugin no puede configurar una línea de estado por sí mismo.

```
/zcar-statusline:agy:zcar on
```

**Después de ejecutarlo, cierra `agy` y vuelve a iniciarlo** para que aparezca la línea de estado.

`/zcar-statusline:agy:zcar on` configura la línea de estado en `~/.gemini/antigravity-cli/settings.json`. Si usas otra, no la toca y te avisa antes.

Cambia la figura, los elementos y los colores con `/zcar`. `agy` solo actualiza la línea de estado cuando cambia su estado, así que la figura no se mueve todo el tiempo, sino que toma una pose nueva en cada actualización. Los detalles y la forma de desinstalarlo están en [agy/README.es.md](agy/README.es.md).

### Actualización

Ejecuta esto desde una terminal y después cierra `agy` y vuelve a iniciarlo. Tu configuración se conserva.

```
agy plugin install https://github.com/stepanowon/zcar-statusline
```

## Actualización y desinstalación

### Actualizar desde una versión anterior

Lo que guardaste con `/zcar` se conserva al actualizar.

**Dentro de Claude Code**

1. Escribe `/plugin`, ve a la pestaña **Marketplaces** y selecciona `zcar-statusline`.
2. Elige **Update marketplace**. Se renueva la lista y se actualiza el plugin.
3. Escribe `/reload-plugins` para aplicarlo a una sesión abierta. Si no, se aplicará la próxima vez que inicies Claude Code.

Activa la actualización automática (auto-update) en el mismo menú para recibir las próximas versiones sin hacer nada.

zcar te avisa cuando sale una versión nueva: un aviso emergente (toast), una vez por versión, y una línea en la parte superior del panel `/zcar` que explica cómo actualizar, hasta que lo hagas. Lee la versión del `plugin.json` de GitHub como máximo una vez al día, y nunca mientras `CLAUDE_CODE_DISABLE_NONESSENTIAL_TRAFFIC` esté definida.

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
- **Git no ejecuta nada que fije una carpeta.** `branch` y `diff` ejecutan `git` en la carpeta de trabajo cada pocos segundos. Una carpeta que llega con su propio `.git`, como una extraída de un archivo comprimido, puede indicar en su configuración comandos que `git diff` ejecutaría: `core.fsmonitor`, o el `clean` o `process` de un filtro. zcar los desactiva. Los filtros de tu propia configuración de Git, como los de Git LFS, siguen funcionando; los cambios en archivos bajo un filtro que fija la carpeta se cuentan sin él, y los cambios dentro de submódulos no se cuentan. Corregido en 0.8.4 (0.2.4 para Codex). Desde 0.11.1 (0.3.1 para Codex), `git diff` tampoco descarga los objetos que falten desde un remoto que indique la carpeta, lo que podía ejecutar su `core.sshCommand`, y en la versión para Codex en Windows ya no se ejecuta en lugar de Git un `git.exe` que esté en la carpeta. Actualiza si usas una versión anterior.

## Licencia

[MIT](LICENSE)
