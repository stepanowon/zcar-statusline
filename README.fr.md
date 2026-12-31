# zcar-statusline

[한국어](README.md) | [English](README.en.md) | [日本語](README.ja.md) | [简体中文](README.zh.md) | [Español](README.es.md) | [Português](README.pt.md) | **Français** | [Deutsch](README.de.md) | [Tiếng Việt](README.vi.md)

<a href="https://namu.wiki/w/%EC%A0%84%EA%B2%A9%20Z%20%EC%9E%91%EC%A0%84"><img src="images/knight-rider.png" alt="David Hasselhoff assis sur le capot de KITT, le pouce levé (lien vers Namuwiki, en coréen)" width="270" align="left" hspace="12"></a>
Un plugin qui place l'œil rouge de KITT, la voiture de *K 2000* (*Knight Rider*), dans la ligne d'état de Claude Code.
Plus vous utilisez de tokens, plus la lumière balaie vite de gauche à droite ; le total de tokens et le coût de la session s'affichent à côté.
Au départ s'affiche une voiture avec le scanner à l'avant. À sa place, vous pouvez [choisir](#choisir-la-lumière) le scanner seul, un feu de camp, une bougie, un chat au clavier, un manchot qui se dandine, des vagues, une fusée ou un panneau avec votre propre texte.
Vous pouvez aussi afficher le modèle, le contexte, Git, les limites d'utilisation et plus encore : aucun autre outil de ligne d'état n'est nécessaire.

<br clear="left"><br>

Dans l'application de bureau, une scène assortie à votre lumière s'affiche [derrière la conversation](#arrière-plan-de-la-conversation) et s'anime pendant que Claude travaille. `/zcar backdrop` la désactive et la réactive.

![Capture d'écran de l'application de bureau Claude : une route du désert au crépuscule derrière la conversation, une voiture noire à la lumière rouge en bas à droite et la ligne d'état au-dessus du prompt](images/desktop.webp)

Installez-le dans Claude Code avec la commande ci-dessous. Les prérequis et les autres méthodes se trouvent dans [Installation](#installation).

```
/plugin install zcar-statusline --marketplace stepanowon/zcar-statusline
```

- [Aperçu](#aperçu) : [Arrière-plan de la conversation](#arrière-plan-de-la-conversation) · [Lumières de la ligne d'état](#lumières-de-la-ligne-détat) · [Effet au-dessus du prompt](#effet-au-dessus-du-prompt)
- [Installation](#installation)
- [Configuration](#configuration)
- [Lire l'affichage](#lire-laffichage)
- [Utilisation dans Codex CLI (expérimental)](#utilisation-dans-codex-cli-expérimental)
- [Utilisation dans Antigravity CLI (expérimental)](#utilisation-dans-antigravity-cli-expérimental)
- [Mise à jour et désinstallation](#mise-à-jour-et-désinstallation)
- [Bon à savoir](#bon-à-savoir)

## Aperçu

### Arrière-plan de la conversation

![Animation où les 20 arrière-plans défilent un à un, chacun avec sa commande](images/backdrops.webp)

<h3><details>
<summary>Tout afficher</summary>

![Les arrière-plans des 20 lumières : une lumière rouge sous une ville, une voiture noire sur une route du désert, un feu de camp, des bougies, des dauphins près d'un phare, une fusée, des pingouins, un chat sur un toit, un chiot, un hibou, une tasse de café, des poissons, un train à vapeur, un garçon et une fille qui s'inclinent dans la cour d'une maison coréenne, un sablier dans un désert au clair de lune, des dinosaures devant un volcan en éruption, un ours en peluche endormi à l'hôpital près de son moniteur cardiaque, un robot assoupi près d'une grande batterie, une grenouille sous un parapluie dans l'orage, et un panneau](images/backdrops.png)

</details></h3>

<br>

Dans l'onglet Code de l'application de bureau, une scène animée assortie à votre lumière s'affiche derrière la conversation. Le feu de camp brûle près d'une tente dans une forêt la nuit, l'aquarium devient la mer, le train franchit un viaduc en montagne et le panneau affiche vos propres mots. La scène change avec la lumière. Elle ne bouge que pendant que la session travaille : quelques secondes après la fin du travail, elle s'arrête, puis reprend de là au travail suivant.

La scène est activée au départ, et `/zcar backdrop` la désactive puis la réactive, comme le rappelle le coin supérieur droit de la scène. L'effet du terminal reste tel quel. Votre choix est conservé dans les sessions suivantes. Rien ne s'affiche dans un terminal ni dans VS Code.

Toutes les scènes sont sombres : l'application passe donc en mode sombre tant que l'une d'elles est affichée. L'application n'a qu'un thème à la fois, et l'arrière-plan remplace donc celui d'un autre plugin. Ce thème revient dans une nouvelle session, une fois l'arrière-plan désactivé avec `/zcar backdrop off`.

### Lumières de la ligne d'état

Ce sont les dessins affichés dans la ligne d'état. Leurs mouvements selon l'état sont décrits dans [Choisir la lumière](#choisir-la-lumière).

| Par défaut · Voiture `/zcar car` ou `/zcar kitt` |
| :---: |
| ![Animation : la lumière à l'avant d'une voiture va et vient, puis s'éteint à la fin du travail](images/kitt.gif) |
| **Scanner `/zcar scanner`** |
| ![Animation : la lumière rouge balaie de gauche à droite, accélère quand des tokens sont utilisés et s'éteint à la fin du travail](images/scanner.gif) |

| Feu de camp<br>`/zcar fire` | Bougie<br>`/zcar candle` | Vagues<br>`/zcar wave` | Fusée<br>`/zcar rocket` |
| :---: | :---: | :---: | :---: |
| ![Animation : un feu de camp flambe sur ses bûches et se réduit à des braises à la fin du travail](images/campfire.gif) | ![Animation : une bougie vacille puis s'éteint à la fin du travail, ne laissant qu'une mèche rougeoyante](images/candle.gif) | ![Animation : une mer calme se soulève en vagues et s'apaise à la fin du travail](images/wave.gif) | ![Animation : une fusée quitte son pas de tir sur une flamme et se pose à la fin du travail](images/rocket.gif) |
| **Manchot**<br>`/zcar penguin` | **Chat**<br>`/zcar cat` | **Chiot**<br>`/zcar puppy` | **Hibou**<br>`/zcar owl` |
| ![Animation : un manchot se dandine sur la glace et s'arrête au centre à la fin du travail](images/penguin.gif) | ![Animation : un chat endormi se réveille pour taper au clavier et se rendort à la fin du travail](images/cat.gif) | ![Animation : un chiot endormi à côté de sa balle se réveille pour courir après elle et se rendort à la fin du travail](images/puppy.gif) | ![Animation : un hibou endormi sur sa branche se réveille pour regarder autour de lui et se rendort à la fin du travail](images/owl.gif) |
| **Café**<br>`/zcar coffee` | **Aquarium**<br>`/zcar fish` | **Train**<br>`/zcar train` | **Panneau**<br>`/zcar sign` |
| ![Animation : un café froid se met à fumer, déborde et se calme à la fin du travail](images/coffee.gif) | ![Animation : un poisson quitte le sable pour nager et y redescend à la fin du travail](images/fish.gif) | ![Animation : un train à vapeur démarre en fumant et s'arrête à la fin du travail](images/train.gif) | ![Animation : deux lignes de votre propre texte défilent sur un panneau vers le bas, le haut, la gauche et la droite](images/sign.gif) |
| **Sablier**<br>`/zcar hourglass` | **Volcan**<br>`/zcar volcano` | **Électrocardiogramme**<br>`/zcar ecg` | **Batterie**<br>`/zcar battery` |
| ![Animation : le sable d'un sablier s'écoule, puis plus vite, et devient rouge en haut quand il en reste peu](images/hourglass.gif) | ![Animation : un volcan fume, la lave monte, il entre en éruption, déborde puis se calme](images/volcano.gif) | ![Animation : un cœur bat à côté de son tracé, puis plus vite, et la ligne devient plate à la fin du travail](images/ecg.gif) | ![Animation : les cellules d'une batterie brillent tour à tour, un éclair frappe, puis la charge baisse et devient rouge](images/battery.gif) |
| **Météo**<br>`/zcar weather` | | | |
| ![Animation : le soleil laisse place aux nuages et à la pluie, puis à l'orage, et le ciel rougit quand la limite s'épuise](images/weather.gif) | | | |

### Effet au-dessus du prompt

La figure de votre lumière sort au-dessus du prompt, et chacune bouge à sa façon. La voiture file et bondit, le chat guette une pelote de laine, le chiot court après une balle qui rebondit, et le pingouin arrive en se dandinant puis glisse sur le ventre. La fusée vole entre les étoiles, le train passe sous sa fumée, des dauphins sautent hors des vagues et une flamme allume les bougies une à une. Le hibou arrive en volant, regarde autour de lui depuis une branche, puis repart. Le sablier arrive en roulant, reste au milieu le temps que son sable s'écoule, puis repart en roulant. Le volcan se remplit de lave jusqu'à l'éruption, projette des roches au sol, laisse couler la lave puis se rendort. L'électrocardiogramme traverse l'écran et dessine en chemin un cœur, qui se remplit et se met à battre. La batterie se charge par un câble, jette des éclairs une fois pleine et allume une à une les ampoules voisines. La météo passe du soleil à la pluie puis à l'orage, et finit par un arc-en-ciel.

![Animation d'une voiture dessinée en points qui va et vient au-dessus du prompt et bondit, avec Toggle Effect : /zcar effect en dessous à droite](images/effect.gif)

![Animation d'un hibou dessiné en points qui arrive en volant au-dessus du prompt, regarde autour de lui depuis une branche, puis repart](images/effect-owl.gif)

![Animation d'un sablier dessiné en points qui arrive en roulant, laisse couler tout son sable et repart](images/effect-hourglass.gif)

![Animation d'un volcan dessiné en points qui entre en éruption, projette des roches, laisse couler la lave au sol puis se calme](images/effect-volcano.gif)

![Animation d'un électrocardiogramme dessiné en points qui traverse l'écran, dessine un cœur et le fait battre](images/effect-ecg.gif)

![Animation d'une batterie dessinée en points qui se charge, jette des éclairs et allume les ampoules voisines](images/effect-battery.gif)

![Animation de la météo dessinée en points : soleil, nuages, orage puis arc-en-ciel](images/effect-weather.gif)

Les figures avancent à vitesse constante, quel que soit le nombre de tokens utilisés, et changent avec la lumière. C'est activé au départ ; `/zcar effect` le désactive puis le réactive, comme le rappelle la ligne sous la figure. L'[arrière-plan](#arrière-plan-de-la-conversation) s'active et se désactive séparément. Les figures sont dessinées en points, comme les lumières de la ligne d'état, et, dans un terminal sans couleur, en silhouettes où les yeux, les fenêtres et d'autres détails restent vides. Elles prennent jusqu'à huit lignes, celle-ci comprise, et ne s'affichent pas avec moins de six. L'effet ne s'affiche que dans un terminal et n'a pas de bouton dans le panneau.

## Installation

### Prérequis

- Claude Code 2.1.348 ou version ultérieure recommandé (la version avec laquelle le plugin a été développé et testé)
- Claude Code dans un terminal, l'onglet Code de l'application de bureau (sessions locales) ou l'extension VS Code
- Un terminal prenant en charge les couleurs 24 bits (true color) est recommandé

### Depuis Claude Code

```
/plugin install zcar-statusline --marketplace stepanowon/zcar-statusline
```

Répondez `y` à `Add marketplace?`, puis choisissez une portée (scope). Choisissez user pour l'avoir dans tous vos projets.

### Depuis un shell

```
claude plugin install zcar-statusline --marketplace stepanowon/zcar-statusline
```

Redémarrez les sessions Claude Code déjà ouvertes. Si vous l'avez déjà installé, consultez [Mettre à jour depuis une version antérieure](#mettre-à-jour-depuis-une-version-antérieure).

## Configuration

### Choisir les éléments dans le panneau

Saisissez `/zcar` dans Claude Code pour ouvrir le panneau de configuration. Les changements apparaissent aussitôt dans la ligne d'état et sont conservés pour les sessions suivantes.

| Touche | Action |
| --- | --- |
| ↑ ↓ ou Tab | Passer d'un élément à l'autre |
| Espace | Faire avancer l'élément sélectionné : `désactivé → ligne 1 → ligne 2 → ligne 3 → ligne 4` |
| ← → | Avancer ou reculer l'élément sélectionné dans sa ligne (sur les boutons : passer de l'un à l'autre) |
| Échap | Fermer le panneau |

`[1]` à `[4]` devant un élément indiquent sa ligne ; `[ ]` signifie qu'il est désactivé. Les boutons du haut s'atteignent aussi avec les flèches et s'actionnent avec Espace. Le panneau rappelle cet ordre en haut et propose, sous les boutons, un lien pour ajouter une étoile au dépôt sur GitHub. Si vous êtes connecté à GitHub CLI (`gh`), l'ouverture du panneau vérifie si vous avez déjà ajouté une étoile et, sinon, affiche le bouton `★ Ajouter une étoile sur GitHub` à la place du lien. L'étoile n'est ajoutée que lorsque vous actionnez ce bouton.

| Bouton | Action |
| --- | --- |
| `Suggérés` | Utiliser les éléments suggérés |
| `Désactiver les ajouts` | Désactiver tous les éléments ajoutés (votre propre `statusLine` reste affiché) |
| `Masquer votre ligne d'état` / `Afficher votre ligne d'état` | Masquer ou afficher la sortie de votre propre `statusLine` |
| `Couleurs: …` | Changer les deux couleurs qui alternent sur les éléments |
| `Lumière: …` | Parcourir `kitt → fire → candle → wave → rocket → penguin → cat → puppy → owl → coffee → fish → train → sebae → hourglass → volcano → ecg → battery → weather → sign → scanner` |
| `Notifier à la fin (1 min+): …` | Activer / désactiver la notification à la fin d'un long travail |
| `Langue : …` | Parcourir `auto` (la langue du système) et les neuf langues |

### Définir les éléments avec une commande

Les éléments s'affichent dans l'ordre où vous les saisissez. Un `/` commence une nouvelle ligne, jusqu'à quatre lignes. Les éléments de la ligne 4 suivent `tok/s`, `total` et le coût, sur la dernière rangée. Pour laisser des lignes vides, saisissez seulement les barres, comme dans `/zcar model / / / cwd duration`. Un terminal étroit coupe la rangée par la droite.

```
/zcar model effort branch diff / context 5h 5h-reset week
```

| Commande | Action |
| --- | --- |
| `/zcar` | Ouvrir le panneau de configuration |
| `/zcar <élément> … / <élément> …` | Afficher uniquement ces éléments, dans cet ordre |
| `/zcar default` | Utiliser les éléments suggérés |
| `/zcar off` | Désactiver tous les éléments ajoutés (le scanner, le feu de camp ou la bougie reste) |
| `/zcar <lumière>` | Passer à une lumière du tableau de [Choisir la lumière](#choisir-la-lumière) (p. ex. `/zcar fire`) |
| `/zcar sign un / deux` | Afficher votre propre texte sur un panneau |
| `/zcar effect` / `/zcar effect on` / `/zcar effect off` | Faire sortir la figure de la lumière au-dessus du prompt / la ranger |
| `/zcar backdrop` / `/zcar backdrop on` / `/zcar backdrop off` | Afficher la scène de la lumière derrière la conversation / la masquer |
| `/zcar color <couleur> <couleur>` | Définir les deux couleurs qui alternent sur les éléments |
| `/zcar color off` | Désactiver les couleurs des éléments |
| `/zcar lang <langue>` | Changer la langue des réglages |
| `/zcar lang auto` | Suivre la langue du système |
| `/zcar notify on` / `/zcar notify off` | Notifier, ou non, la fin d'un travail d'une minute ou plus (désactivé par défaut) |

Avec `/zcar notify on`, la fin d'un travail d'une minute ou plus affiche un message et envoie une notification par le canal configuré dans Claude Code (`preferredNotifChannel`). Selon le terminal et les réglages, c'est une notification de bureau ou une sonnerie ; un terminal qui ne gère ni l'une ni l'autre n'affiche que le message. La durée comprend l'attente de votre réponse.

Un élément activé dans le panneau s'ajoute à la fin de sa ligne, puis se déplace avec ← →. Pour fixer tout l'ordre d'un coup, la commande est plus pratique.

### Choisir la lumière

Juste après l'installation, la voiture s'affiche sur les quatre rangées de gauche. `/zcar fire` allume un feu de camp sur les quatre rangées de gauche, à la place de la voiture. Vos éléments se placent à côté, sur les rangées 1 à 3, et l'état de la session, `tok/s`, le total et le coût sur la rangée 4, suivis des éléments de la ligne 4. `/zcar candle` allume plutôt une bougie, environ deux fois moins large. `/zcar scanner` affiche le scanner seul sur la dernière rangée, et `/zcar kitt` revient à la voiture. Le bouton `Lumière` du panneau permet aussi d'en changer.

| Lumière | Au repos | Pendant le travail | Avec beaucoup de tokens |
| --- | --- | --- | --- |
| Voiture `/zcar kitt` ou `/zcar car` | À l'arrêt, lumière éteinte | La lumière à l'avant va et vient | Une lumière plus rapide |
| Scanner `/zcar scanner` | Lumière éteinte | La lumière va et vient | Une lumière plus rapide |
| Feu de camp `/zcar fire` | Des bûches et des braises | Flambe | Des flammes plus hautes et plus vives |
| Bougie `/zcar candle` | Une mèche rougeoyante | Vacille | Une flamme plus haute et plus vive |
| Vagues `/zcar wave` | Mer calme | Ondule | Des vagues plus hautes, plus rapides et plus écumeuses |
| Fusée `/zcar rocket` | Attend sur son pas de tir | Vole | Une flamme plus longue |
| Manchot `/zcar penguin` | Debout au centre de la glace | Se dandine de long en large | Bat des ailes, et la neige redouble |
| Chat `/zcar cat` | Dort | Tape au clavier | Tape plus vite, la queue dressée |
| Chiot `/zcar puppy` | Dort à côté de sa balle | Court après la balle qui rebondit | Tire la langue, et la balle rebondit plus haut |
| Hibou `/zcar owl` | Dort sur sa branche | Tourne la tête et regarde autour de lui | Écarquille les yeux et bat des ailes |
| Café `/zcar coffee` | Un café froid dans son verre | Fume | Bout et déborde |
| Aquarium `/zcar fish` | Le poisson se repose sur le sable | Nage de long en large | Nage plus vite, avec plus de bulles |
| Train `/zcar train` | Attend à quai | Roule en crachant de la fumée | Roule plus vite, avec une plus longue traînée de fumée |
| Sablier `/zcar hourglass` | Le sable est immobile ; celui du haut est ce qui reste de la limite de 5 h | Le sable s'écoule | S'écoule plus vite, des grains sautent |
| Volcan `/zcar volcano` | Il fume seulement ; la lave à l'intérieur est la part du contexte utilisée | La lave bout et jaillit un peu du cratère | Entre en éruption, la lave coule sur ses pentes |
| Électrocardiogramme `/zcar ecg` | Une ligne plate | Le cœur bat, des battements réguliers défilent | Les battements se resserrent et montent ; ceux d'il y a un instant restent visibles |
| Batterie `/zcar battery` | Lueur douce ; la charge est le contexte restant | Les cellules brillent l'une après l'autre | Un éclair frappe et les cellules clignotent vite |
| Météo `/zcar weather` | Soleil et ciel dégagé ; sa couleur indique ce qui reste de la limite de 5 heures | Des nuages passent et il pleut | Un orage avec des éclairs |

`/zcar sign On livre ce soir / sans aucun bug` affiche votre propre texte sur un panneau. Pendant le travail, les deux lignes défilent ensemble vers le bas, le haut, la gauche puis la droite, avec une pause au centre ; au repos, elles y restent. Elles prennent les deux couleurs des éléments et, contrairement aux autres lumières, ne changent pas de couleur selon l'état. Une ligne compte 30 colonnes au plus, et une seule suffit. `/zcar sign` réaffiche le texte enregistré.

Pour deux lignes, écrivez le texte après `sign` et placez un `/`, entouré d'espaces, à l'endroit du retour à la ligne.

```
/zcar sign On livre ce soir / sans aucun bug
```

Une virgule ne sépare pas les lignes, elle s'affiche dans le texte, et les guillemets sont inutiles. Sans `sign`, le texte est lu comme des noms d'éléments et provoque une erreur.

- Si vous avez votre propre `statusLine`, sa sortie se place en haut, à droite de l'image, et les éléments occupent les rangées restantes.
- S'il y a moins de quatre rangées disponibles, l'image est dessinée plus petite.
- Dans Codex CLI, choisissez-le avec `$zcar`. Codex affiche au plus trois rangées de ligne d'état ; l'image y fait donc trois rangées de haut.
- Dans Antigravity CLI, choisissez-le avec `/zcar`. L'image fait quatre rangées de haut, comme dans Claude Code.

### Éléments disponibles

| Nom | Affiche | Exemple |
| --- | --- | --- |
| `model` | Modèle | `Opus 5.5` |
| `effort` | Effort de réflexion (thinking effort) | `effort high` |
| `context` | Contexte utilisé, en tokens et en pourcentage | `ctx 230.0k/1M 23%` |
| `branch` | Branche Git | `git main` |
| `diff` | Modifications non validées (fichiers suivis) | `+81 -45` |
| `5h` / `5h-reset` | Utilisation du bloc de 5 heures / temps avant sa réinitialisation | `5h 7%` / `5h reset 1h 28m` |
| `week` / `week-reset` | Utilisation hebdomadaire / temps avant sa réinitialisation | `week 5%` / `week reset 3d 4h` |
| `5h-pace` / `week-pace` | Où va l'utilisation au rythme tenu depuis le début de la période : le temps avant épuisement, si cela arrive avant la réinitialisation, sinon l'utilisation à la réinitialisation (`--` pendant les premiers 5 % de la période) | `5h pace ~64%` / `5h pace out in 1h 20m` |
| `week-opus` / `week-sonnet` / `week-fable` | Utilisation hebdomadaire d'un seul modèle | `week opus 12%` |
| `cwd` | Répertoire de travail | `~/app` |
| `tokens` | Tokens de la session : entrée (écritures en cache comprises) / sortie / lectures du cache | `in 5.2k out 613 cached 39.8k` |
| `cache-hit` | Part de l'entrée lue depuis le cache | `cache hit 93%` |
| `duration` | Temps écoulé depuis le début de la session | `session 1h 5m` |
| `turns` | Prompts envoyés | `prompts 12` |
| `version` | Version de Claude Code | `v2.1.348` |

Les éléments suggérés sont `model effort branch diff cwd / context 5h 5h-reset week week-reset`.

L'utilisation passe au jaune à 60 % et au rouge à 85 %. Les valeurs sont actualisées autour de chaque requête et toutes les 10 secondes ; l'utilisation hebdomadaire par modèle est demandée au plus une fois toutes les 5 minutes.

Si une valeur affiche `--` ou si un élément n'apparaît pas, consultez [les raisons](#si-un-élément-affiche----ou-napparaît-pas).

### Couleurs des éléments

Choisissez deux couleurs et elles alternent d'un élément à l'autre, chacune avec son arrière-plan et une couleur de texte assortie, à la place des séparateurs `|`. `tok/s`, `total` et le coût, sur la dernière ligne, les prennent aussi. La valeur par défaut est `amber + blue` ; les réglages enregistrés sans couleurs par une version antérieure restent sans couleurs. Chaque appui sur le bouton `Couleurs` du panneau passe à la paire suivante :

`amber + blue → cyan + pink → teal + purple → amber + purple → teal + pink → cyan + purple → off → amber + blue`

La commande accepte deux couleurs quelconques. Elles se distinguent le mieux si vous en prenez une parmi les arrière-plans clairs à texte foncé (`cyan`, `teal`, `amber`) et une parmi les arrière-plans profonds à texte clair (`blue`, `purple`, `pink`).

```
/zcar color teal pink
```

Les alertes d'utilisation (jaune, rouge) ainsi que le vert et le rouge de `diff` restent la couleur du texte, dans une nuance adaptée à chaque arrière-plan. Les terminaux où `NO_COLOR` est défini n'affichent pas les couleurs des éléments.

### Langue

Le panneau de configuration, la description et les réponses de `/zcar` et l'annonce d'une nouvelle version suivent la langue du système, ou l'anglais si elle n'est pas disponible. Pour la choisir vous-même, saisissez par exemple `/zcar lang fr`. Les langues sont `en`, `ko`, `ja`, `zh`, `es`, `pt`, `fr`, `de`, `vi` ; `/zcar lang` seul affiche la langue actuelle. Les libellés courts de la ligne d'état (`ctx`, `5h reset`, etc.) et les noms saisis après `/zcar` restent en anglais dans toutes les langues.

## Lire l'affichage

![Une ligne d'état avec le modèle, l'effort, Git, le contexte, les limites d'utilisation et le détail des tokens sur trois lignes à arrière-plans colorés, à côté d'une voiture avec le scanner à l'avant et au-dessus de l'état de la session, des tokens par seconde, du total de tokens et du coût](images/color-snapshot.png)

| Affichage | Signification |
| --- | --- |
| Voiture, scanner | Balaie d'autant plus vite que les 5 dernières secondes ont utilisé de tokens. Il ralentit puis s'éteint à la fin du travail. |
| Feu de camp, bougie | Brûle d'autant plus haut et plus vivement que les 5 dernières secondes ont utilisé de tokens. Le feu retombe à la fin du travail. |
| `working` | Ce que fait la session. Toujours affiché avant `tok/s`, quels que soient les éléments choisis. |
| `1.2k tok/s` | Moyenne de tokens par seconde sur les 5 dernières secondes ; `0 tok/s` au repos |
| `total 2.73M tok` | Tous les tokens utilisés par cette session |
| `~$3.41` | Coût estimé de cette session, le même chiffre que `/cost` |

Dans un terminal où la variable d'environnement `NO_COLOR` désactive la couleur, la luminosité du scanner est rendue par des caractères ombrés (`·░▒▓█`) et les autres lumières sont dessinées en art ASCII ; le scanner de la voiture utilise les mêmes caractères ombrés.

![Une ligne d'état sans couleur, la voiture dessinée au trait et sa lumière en caractères ombrés](images/no-color-snapshot.png)

![Animation de la voiture, du scanner, du feu de camp, de la bougie, de la vague, de la fusée, du pingouin, du chat, du chiot, du hibou, du café, de l'aquarium et du train dessinés sans couleur, qui bougent pendant le travail et s'arrêtent à la fin](images/no-color-lights.gif)

### Vitesse du scanner et intensité du feu

| Moyenne sur 5 secondes | Vitesse du scanner | Intensité du feu de camp ou de la bougie |
| --- | --- | --- |
| 0 tok/s (au travail, par exemple pendant l'exécution d'un outil) | 4 cellules par seconde | 75 % |
| 60 tok/s | environ 23 cellules par seconde | environ 87 % |
| 700 tok/s | environ 35 cellules par seconde | environ 94 % |
| 5 000 tok/s ou plus | 44 cellules par seconde (vitesse maximale) | 100 % |

### Couleurs de la lumière

Le scanner, le feu de camp et la bougie changent de couleur pour indiquer ce que fait Claude. Si plusieurs cas s'appliquent, celui placé le plus haut dans le tableau l'emporte.

| Couleur | Quand |
| --- | --- |
| Ambre, clignotant | Une invite attend votre réponse : une demande d'autorisation, une question ou une boîte de dialogue. Elle clignote pendant une minute, puis reste allumée. |
| Violet | Le contexte a atteint le point où la compaction automatique (auto-compact) se déclenche, ou 85 % de la fenêtre si elle est désactivée. |
| Cyan | Un outil est en cours d'exécution. |
| Vert | Un tour vient de se terminer (pendant 2,5 secondes). |
| Rose | 90 % de la limite de 5 heures est utilisée, ou elle sera épuisée en moins de 30 minutes au rythme moyen actuel. |
| Les couleurs propres de la lumière | Tous les autres cas. |

Même quand rien ne tourne, le scanner reste allumé pour montrer la couleur, et les braises du feu de camp ou la mèche de la bougie la prennent. Avec `NO_COLOR` défini, le scanner l'indique en restant immobile, sans la couleur.

L'état de la session, avant `tok/s`, dit la même chose en mots : dans l'ordre du tableau, `waiting`, `ctx full`, `tool`, `done` et `5h low` ; sinon `working` pendant le travail ou `idle` au repos. L'état reste ainsi visible à côté du panneau, dont les couleurs ne changent pas, et dans un terminal avec `NO_COLOR`. `tool` et sa couleur restent affichés une seconde après la fin d'un outil, pour ne pas clignoter quand de courts outils s'enchaînent.

Quand le contexte est plein ou dépasse 90 % de la fenêtre, ou que la limite de 5 heures est presque atteinte, le dessin change aussi : la voiture fait clignoter ses feux de détresse, la bougie raccourcit et la fusée allume son voyant de carburant tandis que sa flamme faiblit. Le café est presque bu, l'aquarium se vide et un signal rouge clignote à côté du train. Au repos, les voyants restent allumés sans clignoter. Les autres lumières ne le signalent que par la couleur et les mots. Dans le sablier, le sable du haut devient rouge dès qu'il reste 15 % ou moins de la limite de 5 heures. La lave du volcan déborde sur ses pentes, même au repos, dès que 90 % ou plus de la fenêtre de contexte est utilisée. La batterie devient orange quand il reste 30 % ou moins de la fenêtre de contexte, et rouge à 10 %. Le ciel de la météo passe du bleu à l'orange puis au rouge à mesure que la limite de 5 heures est consommée.

### Ce qui est compté

| Tokens | `tok/s` | `total` |
| --- | :---: | :---: |
| Entrée | ✓ | ✓ |
| Écritures en cache | ✓ | ✓ |
| Sortie | ✓ | ✓ |
| Lectures du cache | | ✓ |

- Les tokens utilisés par les sous-agents sont inclus.
- Les lectures du cache ne comptent pas dans `tok/s`, car chaque requête relit toute la conversation, ce qui maintiendrait le scanner à sa vitesse maximale.
- La sortie en cours de rédaction est estimée d'après sa longueur, puis corrigée avec le décompte de l'API à la fin de la réponse.

### Si un élément affiche `--` ou n'apparaît pas

- **Sa valeur n'est pas encore connue.** L'élément occupe sa place avec une valeur initiale : `0` pour ce qui se compte, `--` pour ce qu'on ne peut pas encore savoir. `context` se remplit après la première réponse. `effort` commence par le niveau que vous avez défini, ou par le dernier utilisé avec ce modèle ; à défaut, il se remplit après la première requête.
- **Il n'y a pas de place.** Une ligne d'état compte cinq rangées en tout. Si votre propre `statusLine` en occupe trois, une seule ligne tient en plus du scanner, et les dernières lignes sont masquées en premier. `Masquer votre ligne d'état` dans le panneau libère de la place.
- **Le modèle n'a pas de limite propre.** `week-opus`, `week-sonnet` et `week-fable` restent à `--` si votre compte n'a pas de limite hebdomadaire pour ce modèle.
- **Vous n'utilisez pas d'abonnement.** Les éléments `5h` et `week` restent à `--` si vous n'êtes pas connecté avec un abonnement claude.ai.
- **Votre Git est antérieur à 2.26.** `diff` n'est pas affiché : avant de le lire, zcar lit la configuration de Git, ce qui demande Git 2.26 ou plus récent.

## Utilisation dans Codex CLI (expérimental)

Le même dépôt s'installe aussi comme plugin Codex CLI. Les lignes d'état personnalisées sont encore une fonction expérimentale de Codex et peuvent changer.
Il faut Codex CLI 0.173 ou version ultérieure et Node.js 22.18 ou version ultérieure.

```
codex features enable tui_extensions_statusline
codex plugin marketplace add stepanowon/zcar-statusline
codex plugin add zcar-statusline@zcar-statusline
```

Redémarrez Codex, puis choisissez `/statusline` → **Choose a status line provider** → **zcar statusline**.

Envoyez `$zcar` seul pour ouvrir l'écran de réglage dans une nouvelle fenêtre (Windows), ou écrivez le changement à la suite, par exemple `$zcar owl`.

| Saisie | Effet |
| --- | --- |
| `$zcar` | Ouvre l'écran de réglage dans une nouvelle fenêtre |
| `$zcar owl`, `$zcar kitt` … | Choisit la figure |
| `$zcar sign un / deux` | Affiche vos propres mots sur le panneau, une ou deux lignes |
| `$zcar model effort branch / context 5h week` | Choisit les éléments |
| `$zcar color amber blue`, `$zcar color off` | Choisit les deux couleurs de fond, ou aucune |
| `$zcar off` | Retire tous les éléments |
| `$zcar default` | Rétablit les éléments recommandés |

Un `/` commence une nouvelle ligne, et un changement apparaît au bout d'une seconde environ.

| Élément | Affiche |
| --- | --- |
| `model` | Modèle |
| `effort` | Effort de raisonnement |
| `context` | Contexte utilisé et sa part de la fenêtre |
| `branch` | Branche Git |
| `diff` | Lignes ajoutées et supprimées depuis le dernier commit |
| `5h` | Utilisation de la limite de 5 heures |
| `5h-reset` | Temps avant la réinitialisation de la limite de 5 heures |
| `week` | Utilisation de la limite hebdomadaire |
| `week-reset` | Temps avant la réinitialisation de la limite hebdomadaire |
| `cwd` | Répertoire de travail |
| `tokens` | Tokens d'entrée, de sortie et en cache |
| `cache-hit` | Taux de succès du cache de prompts |
| `duration` | Temps écoulé depuis la création de la conversation |
| `version` | Version de Codex |

- Couleurs : deux couleurs différentes parmi `cyan teal amber blue purple pink`, ou `off`
- Lumière : `scanner` (par défaut), `kitt` / `car` (voiture), `fire` (feu de camp), `candle` (bougie), `wave` (vagues), `rocket` (fusée), `penguin` (manchot), `cat` (chat), `puppy` (chiot), `owl` (hibou), `coffee` (café), `fish` (aquarium), `train` (train), `hourglass` (sablier), `volcano` (volcan), `ecg` (électrocardiogramme), `battery` (batterie), `weather` (météo) ou `sign` (panneau)
- `$zcar sign un / deux` : affiche vos propres mots sur le panneau, sur une ou deux lignes de 30 colonnes au plus chacune.
- Les éléments pour lesquels Codex n'envoie pas de valeur affichent `0` ou `--`.

| Voiture `$zcar car` ou `$zcar kitt` |
| :---: |
| ![Une ligne d'état de trois rangées dans Codex CLI avec la voiture et son scanner](images/codex-car.png) |

Codex ne redessine la ligne d'état qu'une fois par seconde : la lumière du scanner avance donc par à-coups, à une seule vitesse, tant que des tokens sont utilisés, et le feu de camp et la bougie changent de forme une fois par seconde. Seules trois rangées sont affichées ; les éléments des troisième et quatrième lignes suivent donc le coût. Les détails et la marche à suivre pour le supprimer se trouvent dans [codex/README.fr.md](codex/README.fr.md).

### Mise à jour

Lancez ceci depuis un terminal, puis quittez Codex et relancez-le. Vos réglages sont conservés.

```
codex plugin marketplace upgrade zcar-statusline
codex plugin add zcar-statusline@zcar-statusline
```

## Utilisation dans Antigravity CLI (expérimental)

Les mêmes figures et éléments peuvent s'afficher sur quatre rangées de la ligne d'état d'Antigravity CLI (`agy`). C'est encore expérimental.

Il faut Antigravity CLI 1.6.2 ou plus récent (testé avec 1.6.4), Node.js 22.18 ou plus récent et Git.

Installez le plugin depuis un terminal.

```
agy plugin install https://github.com/stepanowon/zcar-statusline
```

Relancez ensuite `agy` et activez la ligne d'état. Il faut le faire une fois, car un plugin ne peut pas définir lui-même une ligne d'état.

```
/zcar-statusline:agy:zcar on
```

**Après l'avoir lancée, quittez `agy` et relancez-le** pour que la ligne d'état apparaisse.

`/zcar-statusline:agy:zcar on` définit la ligne d'état dans `~/.gemini/antigravity-cli/settings.json`. Si vous en utilisez une autre, elle n'est pas modifiée et vous êtes d'abord prévenu.

Changez la figure, les éléments et les couleurs avec `/zcar`. `agy` ne met à jour la ligne d'état que lorsque son état change : la figure ne bouge donc pas en continu, mais prend une nouvelle pose à chaque mise à jour. Les détails et la marche à suivre pour le supprimer se trouvent dans [agy/README.fr.md](agy/README.fr.md).

### Mise à jour

Lancez ceci depuis un terminal, puis quittez `agy` et relancez-le. Vos réglages sont conservés.

```
agy plugin install https://github.com/stepanowon/zcar-statusline
```

## Mise à jour et désinstallation

### Mettre à jour depuis une version antérieure

Les réglages enregistrés avec `/zcar` sont conservés lors de la mise à jour.

**Dans Claude Code**

1. Saisissez `/plugin`, ouvrez l'onglet **Marketplaces** et sélectionnez `zcar-statusline`.
2. Choisissez **Update marketplace**. La liste est actualisée et le plugin mis à jour.
3. Saisissez `/reload-plugins` pour l'appliquer à une session ouverte. Sinon, la mise à jour s'appliquera au prochain démarrage de Claude Code.

Activez la mise à jour automatique (auto-update) dans le même menu pour recevoir les versions suivantes sans intervention.

zcar vous prévient quand une nouvelle version sort : une notification (toast), une fois par version, et une ligne en haut du panneau `/zcar` qui indique comment mettre à jour, jusqu’à ce que vous le fassiez. Il lit la version dans le `plugin.json` sur GitHub au plus une fois par jour, et jamais tant que `CLAUDE_CODE_DISABLE_NONESSENTIAL_TRAFFIC` est défini.

**Depuis un shell**

Exécutez les deux commandes dans l'ordre, puis redémarrez Claude Code. La première ne fait qu'actualiser la liste ; la seconde est donc nécessaire aussi.

```
claude plugin marketplace update zcar-statusline
claude plugin update zcar-statusline@zcar-statusline
```

**Vérifier la version**

Cette commande affiche la version installée.

```
claude plugin list
```

### Désactiver temporairement

Exécutez cette commande dans un shell, puis redémarrez Claude Code. Remplacez `disable` par `enable` pour le réactiver.

```
claude plugin disable zcar-statusline@zcar-statusline
```

### Supprimer complètement

1. Désinstallez le plugin. Dans Claude Code, `/plugin uninstall zcar-statusline` fonctionne aussi.

   ```
   claude plugin uninstall zcar-statusline@zcar-statusline
   ```

   Si vous l'avez installé avec une autre portée que user, ajoutez `--scope project` ou `--scope local`.

2. Supprimez la marketplace ajoutée lors de l'installation.

   ```
   claude plugin marketplace remove zcar-statusline
   ```

3. Les réglages enregistrés avec `/zcar` restent après la désinstallation. Si vous n'en avez plus besoin, supprimez le fichier dont le nom commence par `zcar-statusline_` dans `~/.claude/plugins/store/`. Si vous le gardez, vous retrouverez vos réglages en réinstallant le plugin.

4. Redémarrez les sessions Claude Code ouvertes.

Si vous avez retiré `statusLine` de `settings.json`, la ligne d'état reste vide jusqu'à ce que vous le remettiez.

## Bon à savoir

- **Le coût est une estimation, pas votre facture.** L'utilisation couverte par un abonnement n'est pas facturée à ce montant.
- Les tokens d'entrée sont comptés d'un coup à la fin d'une réponse ; la vitesse peut donc bondir à ce moment-là.
- Les requêtes que le moteur envoie de lui-même, comme la compression de la conversation, ne sont pas comptées dans `total`.
- Si la ligne d'état n'a plus de rangée libre, le scanner ou le feu se place à gauche de votre propre sortie ou ne s'affiche pas.
- **Git n'exécute rien de ce qu'un dossier définit.** `branch` et `diff` lancent `git` dans le dossier de travail toutes les quelques secondes. Un dossier livré avec son propre `.git`, par exemple extrait d'une archive, peut indiquer dans sa configuration des commandes que `git diff` exécuterait : `core.fsmonitor`, ou le `clean` ou `process` d'un filtre. zcar les désactive. Les filtres de votre propre configuration Git, comme ceux de Git LFS, fonctionnent toujours ; les modifications des fichiers soumis à un filtre défini par le dossier sont comptées sans lui, et celles des sous-modules ne sont pas comptées. Corrigé dans la 0.8.4 (0.2.4 pour Codex). Depuis la 0.11.1 (0.3.1 pour Codex), `git diff` ne récupère plus non plus les objets manquants depuis un dépôt distant indiqué par le dossier, ce qui pouvait exécuter son `core.sshCommand`, et dans la version pour Codex, sous Windows, un `git.exe` placé dans le dossier n'est plus exécuté à la place de Git. Mettez à jour si vous utilisez une version antérieure.

## Licence

[MIT](LICENSE)
