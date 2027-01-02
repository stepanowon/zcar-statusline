# zcar-statusline: Codex CLI 版（実験的）

[한국어](README.md) | [English](README.en.md) | **日本語** | [简体中文](README.zh.md) | [Español](README.es.md) | [Português](README.pt.md) | [Français](README.fr.md) | [Deutsch](README.de.md) | [Tiếng Việt](README.vi.md)

Codex CLI のカスタムステータスラインに、動く光、トークン速度、セッション情報を表示する MCP サーバーです。
スキャナーの代わりに、スキャナー付きの車、焚き火、ろうそくも選べます。
Codex のこの機能はまだ実験段階のため、仕様が変わる可能性があります。

| 車 `$zcar car` または `$zcar kitt` |
| :---: |
| ![Codex CLI でスキャナー付きの車が表示される 3 行のステータスライン](../images/codex-car.png) |

## インストール

Codex CLI 0.173 以上と Node.js 22.18 以上が必要です。

```
codex features enable tui_extensions_statusline
codex plugin marketplace add stepanowon/zcar-statusline
codex plugin add zcar-statusline@zcar-statusline
```

Codex を再起動し、`/statusline` → **Choose a status line provider** → **zcar statusline** を選びます。

### アップデート

シェルで実行した後、Codex を終了してもう一度起動します。設定は残ります。

```
codex plugin marketplace upgrade zcar-statusline
codex plugin add zcar-statusline@zcar-statusline
```

## 設定

Codex で `$zcar` と入力し、一覧から zcar スキルを選んで、続けて変更内容を書きます。何も書かずに送ると、設定画面が新しいウィンドウで開きます。↑/↓で移動し、Space と ←/→ で変更すると、すぐに保存されます。ウィンドウが開くのは Windows だけで、macOS と Linux ではターミナルで実行するコマンドを案内します。

| 入力 | 動作 |
| --- | --- |
| `$zcar` | 設定画面を新しいウィンドウで開く |
| `$zcar owl`, `$zcar kitt` … | 絵を選ぶ |
| `$zcar sign 1行目 / 2行目` | 電光掲示板に自分の言葉を表示（1〜2 行） |
| `$zcar model effort branch / context 5h week` | 項目を選ぶ |
| `$zcar color amber blue`, `$zcar color off` | 項目の背景色を 2 色選ぶ、またはオフ |
| `$zcar off` | 項目をすべてオフ |
| `$zcar default` | 項目だけをおすすめの構成に戻す |

`/` で行を分け、変更は約 1 秒後に反映されます。

Codex のプラグインは `/zcar` のようなスラッシュコマンドを追加できないため、スキルとして提供しています。モデルが設定コマンドを代わりに実行するので少しトークンを使い、作業フォルダー外の設定ファイルに書き込むための承認を求められることがあります。

| 項目 | 表示内容 |
| --- | --- |
| `model` | モデル |
| `effort` | 推論の強さ |
| `context` | コンテキストの使用量と割合 |
| `branch` | Git ブランチ |
| `diff` | コミットしていない変更の追加・削除行数 |
| `5h` | 5 時間制限の使用率 |
| `5h-reset` | 5 時間制限のリセットまでの残り時間 |
| `5h-pace` | 5 時間の使用率の予測: リセット前に使い切るなら使い切るまでの時間、そうでなければリセット時点の使用率 |
| `week` | 週間制限の使用率 |
| `week-reset` | 週間制限のリセットまでの残り時間 |
| `week-pace` | 週間の使用率の予測（同じ方法） |
| `cwd` | 作業フォルダー |
| `tokens` | 入力・出力・キャッシュのトークン |
| `cache-hit` | キャッシュヒット率 |
| `duration` | 会話を作成してからの経過時間 |
| `version` | Codex のバージョン |

- 項目: `/` で行を分け、最大 4 行です。Codex はステータスラインを 3 行までしか表示しないため、3 行目と 4 行目の項目はコストの後ろに続きます。`off` にすると光とトークン、コストだけを表示します。
- 色: 異なる 2 色または `off`。`cyan teal amber blue purple pink`
- 明かり: `scanner`（既定）、`fire`（焚き火）、`candle`（ろうそく）。焚き火とろうそくは左の 3 行に、項目は右の 1〜2 行目に、トークンとコストは 3 行目に表示されます。`wave`（波）、`rocket`（ロケット）、`penguin`（ペンギン）、`cat`（猫）、`puppy`（子犬）、`owl`（フクロウ）、`coffee`（コーヒー）、`fish`（水槽）、`train`（汽車）、`sebae` / `bow`（新年のお辞儀）、`hourglass`（砂時計）、`volcano`（火山）、`ecg`（心電図）、`battery`（バッテリー）、`weather`（天気）、`sheep`（赤い羊）：これらも左の 3 行に表示されます。`kitt` / `car`（スキャナー付きの車）も左の 3 行に表示されます。
- `$zcar sign 1行目 / 2行目`: 電光掲示板に自分の言葉を 1〜2 行で表示します。1 行は最大 30 桁（全角 15 文字）です。
- Codex が値を送らない項目は `0` または `--` と表示されます。
- Git が 2.26 より古いと `diff` は表示されません。diff を読む前に Git の設定を読むため、Git 2.26 以降が必要です。
- フォルダーの Git 設定にあるコマンドは実行しません。`branch` と `diff` は数秒ごとに作業フォルダーで `git` を実行します。アーカイブから展開したフォルダーのように `.git` ごと受け取ったフォルダーは、`git diff` が実行するコマンド（`core.fsmonitor`、フィルターの `clean`・`process`）を設定に書いておけますが、zcar はそれらを無効にして実行します。Git LFS のようにご自身の Git 設定にあるフィルターはそのまま動きます。フォルダーが指定したフィルターのかかったファイルの変更はフィルターなしで数え、サブモジュール内の変更は数えません。0.2.4 で修正されました。0.3.1 からは、`git diff` がフォルダーの指定するリモートから足りないオブジェクトを取得しないため `core.sshCommand` も実行されず、Windows でフォルダー内の `git.exe` が Git の代わりに実行されることもありません。それより前のバージョンをお使いなら上記の方法で新しいバージョンを入れてください。

### 色なしで使う

`NO_COLOR` を設定したターミナルでは、背景色の代わりに `|` で項目を区切り、スキャナーの明るさは文字の形（`·░▒▓█`）で表します。ほかの光はアスキーアートで描き、車のスキャナーも同じ濃淡で表示します。

## Claude Code 版との違い

- Codex はステータスラインを約 1 秒ごとに更新するため、光はなめらかに流れず 1 秒に 4 マスずつ動きます。Codex で固定された間隔なので、これ以上頻繁には描けません。速度は一定で、トークンを使っている間だけ動きます。焚き火とろうそくも 1 秒に 1 回形が変わります。
- Codex はステータスラインを 3 行までしか表示しないため、4 行の焚き火とろうそくは 3 行の大きさで表示されます。
- 1 秒あたりのトークンは、累計トークンが直近 5 秒間に増えた量から計算します。キャッシュ読み取りは除きます。
- `duration` はスレッドを作成したときからの時間なので、再開したスレッドでは長く表示されます。
- `turns`、`week-opus`、`week-sonnet`、`week-fable` はありません。設定画面は Codex の中ではなく、別のウィンドウで開きます。
- コストは Codex が値を渡したときだけ表示されます。
- コンテキストがウィンドウの 85% に達すると光が紫になります。Codex は圧縮の地点を知らせないためです。応答待ち、ツール実行、ターン終了の色は Claude Code 版だけにあります。同じ理由で、`tok/s` の前に常に表示されるセッションの状態は `ctx full`、`working`、`idle` だけです。

## 開発

```
node --test codex/tests/check.mjs          # テスト
npm --prefix codex install                 # 型チェックツールのインストール（初回のみ）
npm --prefix codex run types               # 型チェック
codex plugin marketplace add ./            # クローンしたリポジトリをマーケットプレイスとして追加
codex plugin add zcar-statusline@zcar-statusline
```

インストールするとファイルが Codex のキャッシュにコピーされるため、変更後は `.codex-plugin/plugin.json` のバージョンを上げて再インストールします。

## 削除

`/statusline` で別の項目を選んでから実行します。

```
codex plugin remove zcar-statusline@zcar-statusline
codex plugin marketplace remove zcar-statusline
```

`~/.codex/zcar.json` は残るので、不要なら削除してください。
