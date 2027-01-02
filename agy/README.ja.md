# Antigravity CLI 用 zcar-statusline（実験的）

[한국어](README.md) | [English](README.en.md) | **日本語** | [简体中文](README.zh.md) | [Español](README.es.md) | [Português](README.pt.md) | [Français](README.fr.md) | [Deutsch](README.de.md) | [Tiếng Việt](README.vi.md)

トークンを使っている間に動く絵と、トークン速度、セッション情報を Antigravity CLI（`agy`）のステータスラインに 4 行で表示します。まだ実験的で、変更される可能性があります。

```
         ZZZ    Gemini Helium (High)  effort high
 ▄     ▄        ctx 0/1.05M 0%  week 13%
 █▂▂█▂▂██▄█▄▄   ~/project  git main
 ▀██▄███▄▄▄▄▄▀  idle           0 tok/s  total 0 tok  v1.6.4
```

## インストール

Antigravity CLI 1.6.2 以上（1.6.4 で確認）、Node.js 22.18 以上、Git が必要です。

シェルでプラグインをインストールします。

```
agy plugin install https://github.com/stepanowon/zcar-statusline
```

次に `agy` を起動し直し、ステータスラインをオンにします。プラグインは自分でステータスラインを登録できないため、一度だけ必要です。

```
/zcar-statusline:agy:zcar on
```

**実行した後、`agy` を終了してもう一度起動してください。** その後、ステータスラインが表示されます。

`/zcar-statusline:agy:zcar on` は `~/.gemini/antigravity-cli/settings.json` にステータスラインを登録します。別のステータスラインを使っている場合は変更せず、先に知らせます。

### アップデート

シェルで実行した後、`agy` を終了してもう一度起動します。設定は残ります。

```
agy plugin install https://github.com/stepanowon/zcar-statusline
```

### プラグインを使わない場合

```
git clone https://github.com/stepanowon/zcar-statusline.git
node zcar-statusline/agy/zcar.mjs install
```

クローンしたリポジトリから直接使うこともできます。`/skills reload` の後に `/zcar on` を実行します。リポジトリを移動したら両方をやり直してください。プラグインと併用しないでください。

## 設定

| 入力 | 動作 |
| --- | --- |
| `/zcar-statusline:agy:zcar on` | ステータスラインをオンにする |
| `/zcar` | 設定画面を新しいウィンドウで開く |
| `/zcar cat`, `/zcar kitt` … | 絵を選ぶ |
| `/zcar sign 1行目 / 2行目` | 電光掲示板に自分の言葉を表示（1〜2 行） |
| `/zcar model effort / context week` | 項目を選ぶ。`/` で行を分け、最大 4 行。4 行目はコストの後ろに続く |
| `/zcar color amber blue`, `/zcar color off` | 項目の背景色を 2 色選ぶ、またはオフ |
| `/zcar off` | 項目をすべてオフ |
| `/zcar default` | すべて初期値に戻す |
| `/zcar remove` | ステータスラインの登録を解除する |

絵: `scanner` `kitt` (`car`) `fire` `candle` `wave` `rocket` `penguin` `cat` `puppy` `owl` `coffee` `fish` `train` `sebae` (`bow`) `hourglass` `volcano` `ecg` `battery` `weather` `sheep` `sign`. 初期値は `cat` です。

| 項目 | 表示内容 |
| --- | --- |
| `model` | モデル |
| `effort` | 推論の強さ |
| `context` | コンテキストの使用量と割合 |
| `branch` | Git ブランチ |
| `diff` | コミットしていない変更の追加・削除行数 |
| `week` | 週間制限の使用率 |
| `week-reset` | 週間制限のリセットまでの残り時間 |
| `week-pace` | 今のペースでの週間制限の予測。リセット前に使い切る場合はそれまでの時間、そうでなければリセット時の使用率 |
| `cwd` | 作業フォルダー |
| `cache-hit` | キャッシュヒット率 |
| `version` | Antigravity CLI のバージョン |

`/zcar` はスキルなので、モデルが設定コマンドを代わりに実行します。そのため少しトークンを使い、承認を求められることがあります。設定は `~/.gemini/antigravity-cli/zcar.json` に保存され、ステータスラインが次に更新されたときに反映されます。

### 設定画面

ターミナルから直接開けばモデルを使いません。新しいウィンドウは Windows と macOS で自動で開きます。Linux ではこのコマンドを使ってください。

```
node "$HOME/.gemini/config/plugins/zcar-statusline/agy/zcar.mjs" ui
```

| キー | 動作 |
| --- | --- |
| ↑ ↓ | 移動 |
| Space | 項目の行を変える（オフ → 1 → 2 → 3 → 4）、ボタンを押す、文字を入力 |
| ← → | 絵と色を変える、項目の順序を変える |
| Esc | 閉じる |

変更はすぐに保存されます。プレビューの値は例です。

## Claude Code 版との違い

- `agy` は状態が変わったときだけステータスラインを更新し、一定間隔で更新する設定はありません。そのため絵は更新のたびに次のポーズになり、その間は止まっています。電光掲示板の文字は、途中で切れたまま止まらないように動きません。
- `tok/s` は直近 5 秒間に増えた出力トークンだけで計算します。`total` は `agy` が送る入力と出力の合計です。
- コンテキストの使用量と割合は、`agy` が割合の計算に使う上限（例: `512K`）を基準にします。モデルの最大サイズより小さい値です。
- 週間制限は Gemini モデルを使うときだけ表示されます。5 時間制限、`tokens`、`duration`、`turns` はありません。
- ツールの実行中、承認待ち、コンテキストがいっぱいのときに絵の色が変わります（電光掲示板を除く）。
- ターミナルが狭いと、入らない項目と絵は省かれます。`NO_COLOR` を設定すると色なしで描きます。

絵のポーズ、出力トークン数、Git の情報、作業フォルダーのパスを `~/.cache/zcar-statusline/agy` に保存します。`agy` が一緒に送るメールアドレスは保存しません。

## 開発

```
node --test agy/tests/check.mjs
node --test pane/tests/check.mjs
npm --prefix codex install
codex/node_modules/.bin/tsc -p agy
```

## 削除

プラグインを削除する前に、`agy` で `/zcar remove` を実行してステータスラインの登録を解除します。その後、シェルで実行します。

```
agy plugin uninstall zcar-statusline
```

設定と記録も消すには次を削除します。最初のものは、プラグインを使わずにインストールした場合だけあります。

- `~/.gemini/config/skills/zcar`
- `~/.gemini/antigravity-cli/zcar.json`
- `~/.cache/zcar-statusline/agy`
