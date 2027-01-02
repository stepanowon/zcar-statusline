# zcar-statusline pour Codex CLI (expérimental)

[한국어](README.md) | [English](README.en.md) | [日本語](README.ja.md) | [简体中文](README.zh.md) | [Español](README.es.md) | [Português](README.pt.md) | **Français** | [Deutsch](README.de.md) | [Tiếng Việt](README.vi.md)

Un serveur MCP qui affiche une lumière en mouvement, la vitesse des tokens et les informations de session dans la ligne d'état personnalisée de Codex CLI.
À la place du scanner, vous pouvez aussi afficher une voiture avec le scanner à l'avant, un feu de camp ou une bougie.
Les lignes d'état personnalisées sont encore une fonctionnalité expérimentale de Codex : leur interface peut changer.

| Voiture `$zcar car` ou `$zcar kitt` |
| :---: |
| ![Une ligne d'état de trois rangées dans Codex CLI avec la voiture et son scanner](../images/codex-car.png) |

## Installation

Il faut Codex CLI 0.173 ou plus récent et Node.js 22.18 ou plus récent.

```
codex features enable tui_extensions_statusline
codex plugin marketplace add stepanowon/zcar-statusline
codex plugin add zcar-statusline@zcar-statusline
```

Redémarrez Codex, puis choisissez `/statusline` → **Choose a status line provider** → **zcar statusline**.

### Mise à jour

Lancez ceci depuis un terminal, puis quittez Codex et relancez-le. Vos réglages sont conservés.

```
codex plugin marketplace upgrade zcar-statusline
codex plugin add zcar-statusline@zcar-statusline
```

## Configuration

Tapez `$zcar` dans Codex, choisissez la skill zcar dans la liste, puis écrivez à la suite ce que vous voulez changer. Sans rien après, l'écran de réglage s'ouvre dans une nouvelle fenêtre : déplacez-vous avec ↑/↓, modifiez avec Espace et ←/→ ; chaque changement est enregistré aussitôt. La fenêtre ne s'ouvre que sous Windows ; sous macOS et Linux, la commande à lancer dans un terminal vous est donnée.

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

C'est une skill, car un plugin Codex ne peut pas ajouter de commande slash comme `/zcar`. Le modèle exécute la commande de réglage à votre place, ce qui consomme quelques tokens, et Codex peut demander l'autorisation d'écrire son fichier de réglages hors de l'espace de travail.

| Élément | Affiche |
| --- | --- |
| `model` | Modèle |
| `effort` | Niveau de raisonnement |
| `context` | Contexte utilisé et sa part de la fenêtre |
| `branch` | Branche Git |
| `diff` | Lignes ajoutées et supprimées depuis le dernier commit |
| `5h` | Utilisation de la limite de 5 heures |
| `5h-reset` | Temps restant avant la réinitialisation de la limite de 5 heures |
| `5h-pace` | Où va l'utilisation sur 5 heures : le temps avant épuisement, si c'est avant la réinitialisation, sinon l'utilisation à la réinitialisation |
| `week` | Utilisation de la limite hebdomadaire |
| `week-reset` | Temps restant avant la réinitialisation de la limite hebdomadaire |
| `week-pace` | Où va l'utilisation hebdomadaire, de la même façon |
| `cwd` | Dossier de travail |
| `tokens` | Tokens d'entrée, de sortie et de cache |
| `cache-hit` | Taux de succès du cache |
| `duration` | Temps écoulé depuis la création de la conversation |
| `version` | Version de Codex |

- Éléments : un `/` commence une nouvelle ligne, jusqu'à quatre lignes. Codex affiche au plus trois rangées de ligne d'état ; les éléments des troisième et quatrième lignes suivent donc le coût. `off` n'affiche que la lumière, les tokens et le coût.
- Couleurs : deux couleurs différentes, ou `off`. `cyan teal amber blue purple pink`
- Lumière : `scanner` (par défaut), `fire` (feu de camp) ou `candle` (bougie). Le feu de camp et la bougie occupent les trois rangées de gauche, les éléments les rangées 1 et 2 à droite, et les tokens et le coût la rangée 3. `wave` (vagues), `rocket` (fusée), `penguin` (manchot), `cat` (chat), `puppy` (chiot), `owl` (hibou), `coffee` (café), `fish` (aquarium), `train` (train), `sebae` / `bow` (révérence du Nouvel An), `hourglass` (sablier), `volcano` (volcan), `ecg` (électrocardiogramme), `battery` (batterie), `weather` (météo), `sheep` (mouton rouge): ils occupent aussi les trois rangées de gauche. `kitt` / `car` (une voiture avec le scanner à l'avant) occupe aussi les trois rangées de gauche.
- `$zcar sign un / deux` : affiche vos propres mots sur le panneau, sur une ou deux lignes de 30 colonnes au plus chacune.
- Les éléments pour lesquels Codex n'envoie pas de valeur affichent `0` ou `--`.
- Si votre Git est antérieur à 2.26, `diff` n'est pas affiché : avant de le lire, zcar lit la configuration de Git, ce qui demande Git 2.26 ou plus récent.
- Git n'exécute rien de ce qu'un dossier définit. `branch` et `diff` lancent `git` dans le dossier de travail toutes les quelques secondes. Un dossier livré avec son propre `.git`, par exemple extrait d'une archive, peut indiquer dans sa configuration des commandes que `git diff` exécuterait : `core.fsmonitor`, ou le `clean` ou `process` d'un filtre. zcar les désactive. Les filtres de votre propre configuration Git, comme ceux de Git LFS, fonctionnent toujours ; les modifications des fichiers soumis à un filtre défini par le dossier sont comptées sans lui, et celles des sous-modules ne sont pas comptées. Corrigé dans la 0.2.4. Depuis la 0.3.1, `git diff` ne récupère plus non plus les objets manquants depuis un dépôt distant indiqué par le dossier, ce qui pouvait exécuter son `core.sshCommand`, et sous Windows, un `git.exe` placé dans le dossier n'est plus exécuté à la place de Git. Si vous utilisez une version antérieure, installez la nouvelle comme indiqué plus haut.

### Sans couleur

Dans un terminal où `NO_COLOR` est défini, les éléments sont séparés par `|` au lieu de couleurs de fond, et la luminosité du scanner est rendue par des caractères ombrés (`·░▒▓█`). Les autres lumières sont dessinées en art ASCII ; le scanner de la voiture utilise les mêmes caractères ombrés.

## Différences avec la version pour Claude Code

- Codex redessine la ligne d'état environ une fois par seconde : la lumière ne glisse donc pas, elle avance de quatre cases par seconde. Cet intervalle est fixé par Codex et on ne peut pas dessiner plus souvent. La vitesse est constante, et la lumière ne bouge que pendant l'utilisation de tokens. Le feu de camp et la bougie changent eux aussi de forme une fois par seconde.
- Codex affiche au plus trois rangées de ligne d'état : le feu de camp et la bougie, hauts de quatre rangées, sont donc dessinés sur trois rangées.
- Les tokens par seconde sont calculés d'après la hausse du total au cours des cinq dernières secondes. Les lectures du cache ne sont pas comptées.
- `duration` est mesuré depuis la création du fil : un fil repris affiche donc une durée longue.
- Il n'y a ni `turns`, ni `week-opus`, `week-sonnet`, `week-fable`. L'écran de réglage s'ouvre dans sa propre fenêtre, pas dans Codex.
- Le coût n'est affiché que lorsque Codex le fournit.
- La lumière devient violette quand le contexte atteint 85 % de la fenêtre, car Codex n'indique pas quand il compacte. Les couleurs pour une invite en attente, un outil en cours et un tour terminé n'existent que dans la version pour Claude Code. Pour la même raison, l'état de la session, toujours affiché avant `tok/s`, n'indique que `ctx full`, `working` et `idle`.

## Développement

```
node --test codex/tests/check.mjs          # tests
npm --prefix codex install                 # installe le vérificateur de types (une fois)
npm --prefix codex run types               # vérification des types
codex plugin marketplace add ./            # ajoute votre clone comme marketplace
codex plugin add zcar-statusline@zcar-statusline
```

L'installation copie les fichiers dans le cache de Codex : après une modification, augmentez la version dans `.codex-plugin/plugin.json` et réinstallez.

## Désinstallation

Choisissez un autre fournisseur dans `/statusline`, puis lancez :

```
codex plugin remove zcar-statusline@zcar-statusline
codex plugin marketplace remove zcar-statusline
```

`~/.codex/zcar.json` est conservé ; supprimez-le si vous n'en avez plus besoin.
