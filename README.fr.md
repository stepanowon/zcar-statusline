# zcar-statusline

[한국어](README.md) | [English](README.en.md) | [日本語](README.ja.md) | [简体中文](README.zh.md) | [Español](README.es.md) | [Português](README.pt.md) | **Français** | [Deutsch](README.de.md) | [Tiếng Việt](README.vi.md)

Un plugin qui place l'œil rouge de KITT, la voiture de *K 2000* (*Knight Rider*), dans la ligne d'état de Claude Code.
Plus vous utilisez de tokens, plus la lumière balaie vite de gauche à droite ; le total de tokens et le coût de la session s'affichent à côté.
À la place du scanner, vous pouvez allumer un [feu de camp ou une bougie](#feu-de-camp-et-bougie) et les regarder brûler pendant que Claude travaille.
Vous pouvez aussi afficher le modèle, le contexte, Git, les limites d'utilisation et plus encore : aucun autre outil de ligne d'état n'est nécessaire.

![Animation : la lumière rouge balaie de gauche à droite, accélère quand des tokens sont utilisés et s'éteint à la fin du travail](images/scanner.gif)

| Feu de camp `/zcar fire` | Bougie `/zcar candle` |
| --- | --- |
| ![Animation : un feu de camp flambe sur ses bûches et se réduit à des braises à la fin du travail](images/campfire.gif) | ![Animation : une bougie vacille puis s'éteint à la fin du travail, ne laissant qu'une mèche rougeoyante](images/candle.gif) |

[![David Hasselhoff assis sur le capot de KITT, le pouce levé (lien vers Namuwiki, en coréen)](images/knight-rider.png)](https://namu.wiki/w/%EC%A0%84%EA%B2%A9%20Z%20%EC%9E%91%EC%A0%84)

- [Installation](#installation)
- [Configuration](#configuration)
- [Lire l'affichage](#lire-laffichage)
- [Utilisation dans Codex CLI (expérimental)](#utilisation-dans-codex-cli-expérimental)
- [Désinstallation](#désinstallation)
- [Bon à savoir](#bon-à-savoir)
- [Confidentialité](#confidentialité)
- [Développement](#développement)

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

Redémarrez les sessions Claude Code déjà ouvertes.

### Mettre à jour depuis une version antérieure

Les réglages enregistrés avec `/zcar` sont conservés lors de la mise à jour.

**Dans Claude Code**

1. Saisissez `/plugin`, ouvrez l'onglet **Marketplaces** et sélectionnez `zcar-statusline`.
2. Choisissez **Update marketplace**. La liste est actualisée et le plugin mis à jour.
3. Saisissez `/reload-plugins` pour l'appliquer à une session ouverte. Sinon, la mise à jour s'appliquera au prochain démarrage de Claude Code.

Activez la mise à jour automatique (auto-update) dans le même menu pour recevoir les versions suivantes sans intervention.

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

## Configuration

### Choisir les éléments dans le panneau

Saisissez `/zcar` dans Claude Code pour ouvrir le panneau de configuration. Les changements apparaissent aussitôt dans la ligne d'état et sont conservés pour les sessions suivantes.

| Touche | Action |
| --- | --- |
| ↑ ↓ ou Tab | Passer d'un élément à l'autre |
| Espace | Faire avancer l'élément sélectionné : `désactivé → ligne 1 → ligne 2 → ligne 3` |
| Échap | Fermer le panneau |

`[1]`, `[2]` et `[3]` devant un élément indiquent sa ligne ; `[ ]` signifie qu'il est désactivé. Les boutons du haut s'atteignent aussi avec les flèches et s'actionnent avec Espace. Le panneau rappelle cet ordre en haut et propose, sous les boutons, un lien pour ajouter une étoile au dépôt sur GitHub.

| Bouton | Action |
| --- | --- |
| `Suggested` | Utiliser les éléments suggérés |
| `Clear` | Désactiver tous les éléments ajoutés |
| `Hide own status line` / `Show own status line` | Masquer ou afficher la sortie de votre propre `statusLine` |
| `Colors: …` | Changer les deux couleurs qui alternent sur les éléments |
| `Light: …` | Parcourir `scanner → fire → candle` |

### Définir les éléments avec une commande

Les éléments s'affichent dans l'ordre où vous les saisissez. Un `/` commence une nouvelle ligne, jusqu'à trois lignes.

```
/zcar model effort branch diff / context 5h 5h-reset week
```

| Commande | Action |
| --- | --- |
| `/zcar` | Ouvrir le panneau de configuration |
| `/zcar <élément> … / <élément> …` | Afficher uniquement ces éléments, dans cet ordre |
| `/zcar default` | Utiliser les éléments suggérés |
| `/zcar off` | Désactiver tous les éléments ajoutés (le scanner, le feu de camp ou la bougie reste) |
| `/zcar fire` / `/zcar candle` / `/zcar scanner` | Passer au feu de camp / à la bougie / au scanner |
| `/zcar color <couleur> <couleur>` | Définir les deux couleurs qui alternent sur les éléments |
| `/zcar color off` | Désactiver les couleurs des éléments |

Un élément activé dans le panneau s'ajoute à la fin de sa ligne ; la commande est donc plus pratique quand l'ordre compte.

### Feu de camp et bougie

`/zcar fire` allume un feu de camp sur les quatre rangées de gauche, à la place du scanner. Vos éléments se placent à côté, sur les rangées 1 à 3, et `tok/s`, le total et le coût sur la rangée 4. `/zcar candle` allume plutôt une bougie, environ deux fois moins large. `/zcar scanner` revient au scanner. Le bouton `Light` du panneau permet aussi d'en changer.

![Une ligne d'état avec le feu de camp allumé](images/campfire.gif)

![Une ligne d'état avec la bougie allumée](images/candle.gif)

- Plus vous utilisez de tokens, plus les flammes sont hautes et vives. À la fin du travail, le feu de camp se réduit à des bûches et des braises, et la bougie à une mèche rougeoyante.
- Si vous avez votre propre `statusLine`, sa sortie se place en haut, à droite du feu, et les éléments occupent les rangées restantes.
- S'il y a moins de quatre rangées disponibles, le feu est dessiné plus petit.
- Dans Codex CLI, choisissez-le avec `light` dans `~/.codex/zcar.json`. Codex affiche au plus trois rangées de ligne d'état ; le feu y fait donc trois rangées de haut.

### Couleurs des éléments

Choisissez deux couleurs et elles alternent d'un élément à l'autre, chacune avec son arrière-plan et une couleur de texte assortie, à la place des séparateurs `|`. `tok/s`, `total` et le coût, sur la dernière ligne, les prennent aussi. La valeur par défaut est `amber + blue` ; les réglages enregistrés sans couleurs par une version antérieure restent sans couleurs. Chaque appui sur le bouton `Colors` du panneau passe à la paire suivante :

`amber + blue → cyan + pink → teal + purple → amber + purple → teal + pink → cyan + purple → off → amber + blue`

La commande accepte deux couleurs quelconques. Elles se distinguent le mieux si vous en prenez une parmi les arrière-plans clairs à texte foncé (`cyan`, `teal`, `amber`) et une parmi les arrière-plans profonds à texte clair (`blue`, `purple`, `pink`).

```
/zcar color teal pink
```

Les alertes d'utilisation (jaune, rouge) ainsi que le vert et le rouge de `diff` restent la couleur du texte, dans une nuance adaptée à chaque arrière-plan. Les terminaux où `NO_COLOR` est défini n'affichent pas les couleurs des éléments.

### Éléments disponibles

| Nom | Affiche | Exemple |
| --- | --- | --- |
| `model` | Modèle | `Opus 5.5` |
| `effort` | Effort de réflexion (thinking effort) | `effort high` |
| `context` | Contexte utilisé, en tokens et en pourcentage | `ctx 46.0k/200k 23%` |
| `branch` | Branche Git | `git main` |
| `diff` | Modifications non validées (fichiers suivis) | `+81 -45` |
| `5h` / `5h-reset` | Utilisation du bloc de 5 heures / temps avant sa réinitialisation | `5h 7%` / `5h reset 1h 28m` |
| `week` / `week-reset` | Utilisation hebdomadaire / temps avant sa réinitialisation | `week 5%` / `week reset 3d 4h` |
| `week-opus` / `week-sonnet` / `week-fable` | Utilisation hebdomadaire d'un seul modèle | `week opus 12%` |
| `cwd` | Répertoire de travail | `~/app` |
| `tokens` | Tokens de la session : entrée (écritures en cache comprises) / sortie / lectures du cache | `in 5.2k out 613 cached 39.8k` |
| `cache-hit` | Part de l'entrée lue depuis le cache | `cache hit 93%` |
| `duration` | Temps écoulé depuis le début de la session | `session 1h 5m` |
| `turns` | Prompts envoyés | `prompts 12` |
| `version` | Version de Claude Code | `v2.1.348` |

Les éléments suggérés sont `model effort branch diff cwd / context 5h 5h-reset week week-reset`.

### Si un élément n'apparaît pas

- **Sa valeur n'est pas encore connue.** Un élément sans valeur est masqué. `context` apparaît après la première réponse. `effort` commence par le niveau que vous avez défini, ou par le dernier utilisé avec ce modèle ; à défaut, il apparaît après la première requête.
- **Il n'y a pas de place.** Une ligne d'état compte cinq rangées en tout. Si votre propre `statusLine` en occupe trois, une seule ligne tient en plus du scanner, et les dernières lignes sont masquées en premier. `Hide own status line` dans le panneau libère de la place.
- **Le modèle n'a pas de limite propre.** `week-opus`, `week-sonnet` et `week-fable` n'apparaissent que si votre compte a une limite hebdomadaire pour ce modèle.
- **Vous n'utilisez pas d'abonnement.** Les éléments `5h` et `week` n'apparaissent que si vous êtes connecté avec un abonnement claude.ai.

L'utilisation passe au jaune à 60 % et au rouge à 85 %. Les valeurs sont actualisées autour de chaque requête et toutes les 10 secondes ; l'utilisation hebdomadaire par modèle est demandée au plus une fois toutes les 5 minutes.

### Changer la vitesse et les couleurs

Clonez le dépôt, modifiez les constantes ci-dessous et exécutez `claude --plugin-dir <dossier>`.

| Constante | Par défaut | Signification |
| --- | --- | --- |
| `WINDOW_MS` dans `shared/rate.ts` | `5000` | Période d'utilisation qui détermine la vitesse, en millisecondes |
| `TRACK_CELLS` dans `shared/scanner.ts` | `24` | Largeur du scanner, en cellules |
| `MIN_SPEED` / `MAX_SPEED` dans `shared/scanner.ts` | `4` / `44` | Vitesse minimale / maximale, en cellules par seconde |
| `MAX_RATE` dans `shared/scanner.ts` | `5000` | `tok/s` auquel le scanner atteint sa vitesse maximale |
| `BASE_HEAT` dans `shared/scene.ts` | `0.75` | Intensité du feu pendant un travail sans tokens, de 0 à 1 |
| `MIN_PACE` / `MAX_PACE` dans `shared/scene.ts` | `0.8` / `1.7` | Rapidité du mouvement des flammes |
| `MAX_RATE` dans `shared/scene.ts` | `5000` | `tok/s` auquel le feu est le plus haut |
| `columns` dans `shared/campfire.ts` | `13` | Largeur du feu de camp, en cellules |

Les couleurs du scanner se trouvent dans `LAMP` (les lampes) et `HOUSING` (la lueur derrière elles), dans `shared/scanner.ts`, et celles des flammes dans `FLAME`, dans `shared/scene.ts`.

## Lire l'affichage

![Une ligne d'état avec le modèle, l'effort, Git, le contexte, les limites d'utilisation et le détail des tokens sur trois lignes à arrière-plans colorés, au-dessus du scanner rouge, des tokens par seconde, du total de tokens et du coût](images/color-snapshot.png)

| Affichage | Signification |
| --- | --- |
| Scanner | Balaie d'autant plus vite que les 5 dernières secondes ont utilisé de tokens. Il ralentit puis s'éteint à la fin du travail. |
| Feu de camp, bougie | Brûle d'autant plus haut et plus vivement que les 5 dernières secondes ont utilisé de tokens. Le feu retombe à la fin du travail. |
| `1.2k tok/s` | Moyenne de tokens par seconde sur les 5 dernières secondes ; `idle` au repos |
| `total 2.73M tok` | Tous les tokens utilisés par cette session |
| `~$3.41` | Coût estimé de cette session, le même chiffre que `/cost` |

Dans un terminal où la variable d'environnement `NO_COLOR` désactive la couleur, la luminosité est rendue par des caractères ombrés, y compris pour le feu de camp et la bougie.

![Le scanner en plein travail, dessiné en caractères ombrés et sans couleur](images/no-color-snapshot.png)

### Vitesse du scanner et intensité du feu

| Moyenne sur 5 secondes | Vitesse du scanner | Intensité du feu de camp ou de la bougie |
| --- | --- | --- |
| 0 tok/s (au travail, par exemple pendant l'exécution d'un outil) | 4 cellules par seconde | 75 % |
| 60 tok/s | environ 23 cellules par seconde | environ 87 % |
| 700 tok/s | environ 35 cellules par seconde | environ 94 % |
| 5 000 tok/s ou plus | 44 cellules par seconde (vitesse maximale) | 100 % |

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

## Utilisation dans Codex CLI (expérimental)

Le même dépôt s'installe aussi comme plugin Codex CLI. Les lignes d'état personnalisées sont encore une fonction expérimentale de Codex et peuvent changer.
Il faut Codex CLI 0.173 ou version ultérieure et Node.js 22.18 ou version ultérieure.

```
codex features enable tui_extensions_statusline
codex plugin marketplace add stepanowon/zcar-statusline
codex plugin add zcar-statusline@zcar-statusline
```

Redémarrez Codex, puis choisissez `/statusline` → **Choose a status line provider** → **zcar statusline**.

Choisissez les éléments dans `~/.codex/zcar.json`. Un `/` commence une nouvelle ligne, et une modification enregistrée apparaît au bout d'une seconde environ.

```json
{
  "items": "model effort branch / context 5h week",
  "colors": "amber blue",
  "light": "fire"
}
```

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
- Lumière (`light`) : `scanner` (par défaut), `fire` (feu de camp) ou `candle` (bougie)
- Si un nom d'élément ou de couleur est erroné, un message comme `zcar: Unknown item: …` remplace la deuxième ligne d'éléments. Si c'est un élément qui est erroné, les éléments suggérés s'affichent à la place.
- Les éléments pour lesquels Codex n'envoie pas de valeur sont omis.

![Une ligne d'état de trois rangées dans Codex CLI avec le feu de camp allumé](images/codex-campfire.png)

![Une ligne d'état de trois rangées dans Codex CLI avec la bougie allumée](images/codex-candle.png)

Codex ne redessine la ligne d'état qu'une fois par seconde : la lumière du scanner avance donc par à-coups, à une seule vitesse, tant que des tokens sont utilisés, et le feu de camp et la bougie changent de forme une fois par seconde. Seules trois rangées sont affichées ; les éléments de la troisième ligne suivent donc le coût. Il n'y a pas de panneau `/zcar`. Les détails et la marche à suivre pour le supprimer se trouvent dans [codex/README.md](codex/README.md) (en coréen).

## Désinstallation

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

## Confidentialité

- **Réseau :** Avec les éléments suggérés, aucune requête n'est envoyée. Ce n'est que si `week-opus`, `week-sonnet` ou `week-fable` est activé que le plugin demande au serveur d'Anthropic (`api.anthropic.com`) l'utilisation de votre compte. Claude Code ajoute lui-même les identifiants ; le plugin ne peut pas les voir.
- **Stockage :** Seuls vos réglages `/zcar`, l'utilisation par modèle qui a été demandée et le dernier effort utilisé avec chaque modèle sont enregistrés, sur cet ordinateur.
- **Lecture :** Pour compter les tokens utilisés avant son installation ou lors d'exécutions précédentes, le plugin lit les transcriptions de la session en cours et de ses sous-agents, et n'en utilise que le nombre de tokens.
- **Commandes :** Il exécute `git` quand `branch` ou `diff` est activé, ou quand le panneau de configuration est ouvert.

## Développement

```
claude --plugin-dir .       # exécuter depuis ce dossier sans installer
claude plugin test .        # lancer les tests
claude plugin validate .    # vérifier le manifeste et les modules
node --test codex/tests/check.mjs  # vérifier la version Codex
npx -p typescript@5 tsc -p .  # vérifier les types, une fois générés par la première commande
```

| Fichier | Rôle |
| --- | --- |
| **`claude/`** | **Pour Claude Code** |
| `claude/hooks.json` | Indique le module que Claude Code charge |
| `claude/register.tsx` | Se branche sur les événements, compte les tokens, exécute `/zcar` |
| `claude/statusline.tsx` | Dessine l'affichage pour le terminal |
| `claude/band.tsx` | Dessine l'affichage pour l'application de bureau et VS Code |
| `claude/pane.tsx` | Le panneau de configuration : ses boutons et ses touches |
| `claude/meter.ts` | Mesure la vitesse et déplace la lumière |
| `claude/totals.ts` | Additionne les tokens et le coût de la session |
| `claude/facts.ts`, `claude/effort.ts` | Rassemblent ce que les éléments affichent |
| `claude/settings.ts` | Conserve la disposition choisie |
| `claude/theme.ts` | Les couleurs d'alerte en l'absence d'arrière-plan coloré |
| `claude/limits.ts` | Demande et interprète l'utilisation hebdomadaire par modèle |
| **`codex/`** | **Pour Codex CLI** |
| `codex/statusline.mjs`, `codex/provider.ts` | Le serveur MCP qui fournit la ligne d'état, et ce qu'il dessine |
| `codex/resolve.mjs` | Permet à Node de trouver les modules partagés |
| `codex/fire.ts` | Dessine le feu de camp et la bougie dans le format attendu par Codex |
| `codex/mcp.json` | Configuration du lancement du serveur |
| **`shared/`** | **Code utilisé par les deux plugins** |
| `shared/items.ts` | Les éléments disponibles et leur format d'affichage |
| `shared/colors.ts` | Les couleurs d'arrière-plan et de texte des éléments, et leurs paires |
| `shared/layout.ts` | Place les éléments sur les lignes et lit les arguments de `/zcar` |
| `shared/display.ts` | Ce que les deux affichages ont en commun : lignes, chiffres et couleurs d'alerte |
| `shared/rate.ts` | Tokens par seconde sur les 5 dernières secondes |
| `shared/git.ts` | Lit la branche et le diff |
| `shared/scanner.ts` | La vitesse, la rémanence et les couleurs du scanner |
| `shared/campfire.ts` | Dessine les flammes, les bûches et les étincelles du feu de camp |
| `shared/candle.ts` | Dessine la bougie et sa flamme |
| `shared/scene.ts` | Convertit les deux feux en caractères et en couleurs, et règle leur intensité |
| `shared/usage.ts` | Additionne l'utilisation et met en forme les nombres |
| `*/tests/` | Les tests de chaque dossier |
| `.claude-plugin/`, `.codex-plugin/`, `.agents/` | Les manifestes, gardés à la racine car l'installation les cherche à cet endroit |

Avec `--plugin-dir`, les réglages `/zcar` sont enregistrés séparément de ceux du plugin installé.

## Licence

[MIT](LICENSE), sauf `images/knight-rider.png`, utilisée avec autorisation et qui reste la propriété du titulaire de ses droits.

---

Projet de fan non officiel, sans lien avec les ayants droit de *Knight Rider*, ni avec Anthropic ou OpenAI.
