# zcar-statusline

[한국어](README.md) | [English](README.en.md) | **日本語** | [简体中文](README.zh.md) | [Español](README.es.md) | [Português](README.pt.md) | [Français](README.fr.md) | [Deutsch](README.de.md) | [Tiếng Việt](README.vi.md)

ドラマ『ナイトライダー』に登場するキットの赤い目を、Claude Code のステータスラインに表示するプラグインです。
トークンを多く使うほど光が速く左右に動き、セッションの合計トークン数とコストも一緒に表示します。
スキャナーの代わりに[焚き火やろうそく](#焚き火とろうそく)を灯して、炎を眺めることもできます。
モデル、コンテキスト、Git、使用量の上限などの項目も選んで表示できるので、別のステータスラインツールは必要ありません。

![赤い光が左右に動き、トークンが増えると速くなり、作業が終わると消えるアニメーション](images/scanner.gif)

| 焚き火 `/zcar fire` | ろうそく `/zcar candle` |
| --- | --- |
| ![薪の上で燃える焚き火が、作業が終わると残り火になるアニメーション](images/campfire.gif) | ![揺れながら燃えるろうそくが、作業が終わると消えて赤い芯だけが残るアニメーション](images/candle.gif) |

[![キットのボンネットに腰かけて親指を立てるデビッド・ハッセルホフ (クリックすると韓国語のナムウィキへ移動)](images/knight-rider.png)](https://namu.wiki/w/%EC%A0%84%EA%B2%A9%20Z%20%EC%9E%91%EC%A0%84)

- [インストール](#インストール)
- [設定](#設定)
- [表示の見方](#表示の見方)
- [Codex CLI で使う（実験的）](#codex-cli-で使う実験的)
- [アンインストール](#アンインストール)
- [知っておきたいこと](#知っておきたいこと)
- [プライバシー](#プライバシー)
- [開発](#開発)

## インストール

### 必要な環境

- Claude Code 2.1.348 以降を推奨（このバージョンで開発、テストしています）
- ターミナルで動かす Claude Code、デスクトップアプリの Code タブ（ローカルセッション）、または VS Code 拡張機能
- トゥルーカラー対応のターミナルを推奨

### Claude Code の中でインストール

```
/plugin install zcar-statusline --marketplace stepanowon/zcar-statusline
```

`Add marketplace?` と聞かれたら `y` を押し、インストール範囲（scope）を選びます。すべてのプロジェクトで使うなら user を選んでください。

### シェルからインストール

```
claude plugin install zcar-statusline --marketplace stepanowon/zcar-statusline
```

すでに開いている Claude Code は、再起動すると反映されます。

### 以前のバージョンからのアップグレード

`/zcar` で保存した設定は、アップグレードしてもそのまま残ります。

**Claude Code の中で**

1. `/plugin` と入力し、**Marketplaces** タブで `zcar-statusline` を選びます。
2. **Update marketplace** を選ぶと、一覧が更新され、プラグインも新しいバージョンになります。
3. 開いているセッションにすぐ反映するには `/reload-plugins` と入力します。次に Claude Code を起動したときは自動で反映されます。

同じメニューで自動アップデート（auto-update）をオンにすると、次からは新しいバージョンが自動で入ります。

**シェルから**

次の 2 つのコマンドを順に実行してから、Claude Code を再起動します。最初のコマンドは一覧を更新するだけなので、2 つ目も必要です。

```
claude plugin marketplace update zcar-statusline
claude plugin update zcar-statusline@zcar-statusline
```

**バージョンの確認**

インストール済みのバージョンは、次のコマンドで確認できます。

```
claude plugin list
```

## 設定

### パネルで選ぶ

Claude Code で `/zcar` と入力すると、設定パネルが開きます。変更はすぐステータスラインに反映され、次のセッションにも引き継がれます。

| キー | 動作 |
| --- | --- |
| ↑ ↓ または Tab | 項目を移動 |
| スペース | 選んだ項目を `オフ → 1 行目 → 2 行目 → 3 行目` の順に切り替え |
| Esc | パネルを閉じる |

項目の前の `[1]`、`[2]`、`[3]` は表示される行の番号で、`[ ]` はオフの状態です。上部のボタンも矢印キーで移動し、スペースで押します。この順番はパネルの上部にも表示され、ボタンの下には GitHub リポジトリにスターを付けるためのリンクがあります。

| ボタン | 動作 |
| --- | --- |
| `Suggested` | おすすめの項目にする |
| `Clear` | 追加した項目をすべてオフにする |
| `Hide own status line` / `Show own status line` | 既存の `statusLine` の出力を隠す / 再び表示する |
| `Colors: …` | 項目に交互に付ける 2 色の組み合わせを変える |
| `Light: …` | `scanner → fire → candle` の順に切り替える |

### コマンドで指定する

項目名を書いた順に表示します。`/` で行を分け、最大 3 行まで指定できます。

```
/zcar model effort branch diff / context 5h 5h-reset week
```

| コマンド | 動作 |
| --- | --- |
| `/zcar` | 設定パネルを開く |
| `/zcar <項目> … / <項目> …` | 書いた項目だけを、その順に表示 |
| `/zcar default` | おすすめの項目にする |
| `/zcar off` | 追加した項目をすべてオフにする（スキャナー、焚き火、ろうそくは残ります） |
| `/zcar fire` / `/zcar candle` / `/zcar scanner` | 焚き火 / ろうそく / スキャナーに切り替える |
| `/zcar color <色> <色>` | 項目に交互に付ける 2 色を決める |
| `/zcar color off` | 項目の色をオフにする |

パネルでオンにした項目は行の末尾に追加されるので、順番を決めたいときはコマンドが便利です。

### 焚き火とろうそく

`/zcar fire` と入力すると、スキャナーの代わりに左側の 4 行で焚き火が燃えます。選んだ項目は右側の 1〜3 行目に、`tok/s`、合計トークン数、コストは 4 行目に表示されます。`/zcar candle` と入力すると、幅が半分ほどのろうそくが灯ります。`/zcar scanner` で元に戻ります。パネルの `Light` ボタンでも切り替えられます。

![焚き火が燃えているステータスライン](images/campfire.gif)

![ろうそくが燃えているステータスライン](images/candle.gif)

- トークンを多く使うほど炎が高く、速くなります。作業が終わると徐々に弱まり、焚き火は薪と残り火だけ、ろうそくは赤い芯だけになります。
- 自分の `statusLine` の出力は火の右側の一番上に表示され、残りの行に項目が入ります。
- 使える行が 4 行より少ないと、火も小さくなります。
- Codex CLI では `~/.codex/zcar.json` の `light` で選びます。Codex はステータスラインを 3 行までしか表示しないため、3 行の大きさになります。

### 項目の色

2 色を選ぶと、項目ごとに背景色と、その背景に合わせた文字色が交互に付き、区切りの `|` はなくなります。一番下の行の `tok/s`、`total`、コストにも同じように付きます。初期値は `amber + blue` です。以前のバージョンで保存した設定に色がなければ、オフのままです。パネルの `Colors` ボタンを押すたびに、次の組み合わせに変わります。

`amber + blue → cyan + pink → teal + purple → amber + purple → teal + pink → cyan + purple → off → amber + blue`

コマンドでは好きな 2 色を選べます。明るい背景（暗い文字）の `cyan`、`teal`、`amber` と、濃い背景（明るい文字）の `blue`、`purple`、`pink` から 1 色ずつ選ぶと、最も見分けやすくなります。

```
/zcar color teal pink
```

使用率の警告（黄、赤）と `diff` の緑、赤は、背景に合わせた色調の文字色として残ります。`NO_COLOR` を設定したターミナルでは色を付けません。

### 選べる項目

| 名前 | 表示内容 | 例 |
| --- | --- | --- |
| `model` | モデル | `Opus 5.5` |
| `effort` | Thinking effort | `effort high` |
| `context` | コンテキストの使用量と割合 | `ctx 46.0k/200k 23%` |
| `branch` | Git ブランチ | `git main` |
| `diff` | コミットしていない変更（追跡中のファイル） | `+81 -45` |
| `5h` / `5h-reset` | 5 時間ブロックの使用率 / リセットまでの時間 | `5h 7%` / `5h reset 1h 28m` |
| `week` / `week-reset` | 週間使用率 / リセットまでの時間 | `week 5%` / `week reset 3d 4h` |
| `week-opus` / `week-sonnet` / `week-fable` | モデル別の週間使用率 | `week opus 12%` |
| `cwd` | 作業フォルダー | `~/app` |
| `tokens` | セッションの入力（キャッシュ書き込みを含む）/ 出力 / キャッシュ読み取りトークン | `in 5.2k out 613 cached 39.8k` |
| `cache-hit` | 入力のうちキャッシュから読み取った割合 | `cache hit 93%` |
| `duration` | セッションの経過時間 | `session 1h 5m` |
| `turns` | 送信したプロンプトの数 | `prompts 12` |
| `version` | Claude Code のバージョン | `v2.1.348` |

おすすめの項目は `model effort branch diff cwd / context 5h 5h-reset week week-reset` です。

### 項目が表示されないとき

- **値がまだ分からない場合:** 値のない項目は表示しません。`context` は最初の応答のあとに表示されます。`effort` は、設定された値か、そのモデルで最後に使われた値を先に表示します。どちらもなければ、最初のリクエストのあとに表示されます。
- **表示する場所が足りない場合:** ステータスラインは全体で 5 行までです。既存の `statusLine` が 3 行なら、スキャナーのほかに入るのは 1 行だけで、入りきらない分は後ろの行から隠れます。パネルの `Hide own status line` で場所を空けられます。
- **モデル専用の上限がない場合:** `week-opus`、`week-sonnet`、`week-fable` は、アカウントにそのモデル専用の週間上限があるときだけ表示されます。
- **サブスクリプションではない場合:** `5h` と `week` の項目は、claude.ai のサブスクリプションでログインしているときだけ表示されます。

使用率は 60% から黄色、85% から赤色になります。値はリクエストの前後と 10 秒ごとに更新され、モデル別の週間使用率の取得は 5 分に 1 回以下です。

### 速度と色を変える

リポジトリをクローンして次の定数を変更し、`claude --plugin-dir <フォルダー>` で起動します。

| 定数 | 既定値 | 意味 |
| --- | --- | --- |
| `shared/rate.ts` の `WINDOW_MS` | `5000` | 速度を決める集計時間（ミリ秒） |
| `shared/scanner.ts` の `TRACK_CELLS` | `24` | スキャナーの幅（マス） |
| `shared/scanner.ts` の `MIN_SPEED` / `MAX_SPEED` | `4` / `44` | 最低 / 最高速度（毎秒のマス数） |
| `shared/scanner.ts` の `MAX_RATE` | `5000` | スキャナーが最高速度に達する `tok/s` |
| `shared/scene.ts` の `BASE_HEAT` | `0.75` | 作業中でトークンがないときの火の強さ（0〜1） |
| `shared/scene.ts` の `MIN_PACE` / `MAX_PACE` | `0.8` / `1.7` | 炎が動く速さ |
| `shared/scene.ts` の `MAX_RATE` | `5000` | 火が最も大きくなる `tok/s` |
| `shared/campfire.ts` の `columns` | `13` | 焚き火の幅（マス） |

スキャナーの色は `shared/scanner.ts` の `LAMP`（ランプ）と `HOUSING`（ランプの後ろに広がる光）、炎の色は `shared/scene.ts` の `FLAME` で変更できます。

## 表示の見方

![モデル、effort、Git、コンテキスト、使用量の上限、トークンの内訳が背景色付きの 3 行で表示され、その下に赤いスキャナー、毎秒トークン数、合計トークン数、コストが並ぶステータスライン](images/color-snapshot.png)

| 表示 | 意味 |
| --- | --- |
| スキャナー | 直近 5 秒間に使ったトークンが多いほど速く動きます。作業が終わると、減速して消えます。 |
| 焚き火、ろうそく | 直近 5 秒間に使ったトークンが多いほど炎が高く、速くなります。作業が終わると弱まって消えます。 |
| `1.2k tok/s` | 直近 5 秒間の毎秒平均トークン数。待機中は `idle` と表示されます。 |
| `total 2.73M tok` | このセッションで使った合計トークン数 |
| `~$3.41` | このセッションの推定コスト。`/cost` と同じ値です。 |

環境変数 `NO_COLOR` で色をオフにしたターミナルでは、明るさを文字の濃淡で表示します。焚き火とろうそくも同じです。

![色を使わず文字の濃淡で描いたスキャナーが作業中に動いているステータスライン](images/no-color-snapshot.png)

### スキャナーの速度と火の強さ

| 直近 5 秒間の平均 | スキャナーの速度 | 焚き火、ろうそくの強さ |
| --- | --- | --- |
| 0 tok/s（ツールの実行など作業中） | 毎秒 4 マス | 75% |
| 60 tok/s | 毎秒約 23 マス | 約 87% |
| 700 tok/s | 毎秒約 35 マス | 約 94% |
| 5,000 tok/s 以上 | 毎秒 44 マス（最高速度） | 100% |

### 集計の基準

| トークンの種類 | `tok/s` | `total` |
| --- | :---: | :---: |
| 入力 | ✓ | ✓ |
| キャッシュ書き込み | ✓ | ✓ |
| 出力 | ✓ | ✓ |
| キャッシュ読み取り | | ✓ |

- サブエージェントが使ったトークンも含みます。
- キャッシュ読み取りは、リクエストのたびに会話全体が数えられるため `tok/s` から除いています。含めるとスキャナーが常に最高速度で動いてしまいます。
- 生成中の出力は文字数から推定し、応答が終わると API が返した値に補正します。

## Codex CLI で使う（実験的）

同じリポジトリを Codex CLI のプラグインとしてもインストールできます。Codex のカスタムステータスラインはまだ実験的な機能で、変更される可能性があります。
Codex CLI 0.173 以降と Node.js 22.18 以降が必要です。

```
codex features enable tui_extensions_statusline
codex plugin marketplace add stepanowon/zcar-statusline
codex plugin add zcar-statusline@zcar-statusline
```

Codex を再起動し、`/statusline` → **Choose a status line provider** → **zcar statusline** を選びます。

表示する項目は `~/.codex/zcar.json` で変更します。`/` で行を分け、保存すると約 1 秒後に反映されます。

```json
{
  "items": "model effort branch / context 5h week",
  "colors": "amber blue",
  "light": "fire"
}
```

| 項目 | 表示内容 |
| --- | --- |
| `model` | モデル |
| `effort` | 推論の強さ |
| `context` | コンテキストの使用量と割合 |
| `branch` | Git ブランチ |
| `diff` | 未コミットの変更で追加・削除された行数 |
| `5h` | 5 時間の上限の使用率 |
| `5h-reset` | 5 時間の上限がリセットされるまでの時間 |
| `week` | 週間の上限の使用率 |
| `week-reset` | 週間の上限がリセットされるまでの時間 |
| `cwd` | 作業フォルダー |
| `tokens` | 入力・出力・キャッシュのトークン |
| `cache-hit` | キャッシュのヒット率 |
| `duration` | 会話を作成してからの経過時間 |
| `version` | Codex のバージョン |

- 色: `cyan teal amber blue purple pink` のうち異なる 2 色、または `off`
- 明かり（`light`）: `scanner`（既定）、`fire`（焚き火）、`candle`（ろうそく）
- 項目名や色名が間違っていると、2 行目の項目の位置に `zcar: Unknown item: …` のような案内が出ます。項目名が間違っている場合は、おすすめの項目が代わりに表示されます。
- Codex が値を送らない項目は自動的に省かれます。

![Codex CLI で焚き火が燃えている 3 行のステータスライン](images/codex-campfire.png)

![Codex CLI でろうそくが燃えている 3 行のステータスライン](images/codex-candle.png)

Codex はステータスラインを 1 秒に 1 回しか描き直さないため、スキャナーの光はトークンを使っている間、一定の速度で段階的に動き、焚き火とろうそくは 1 秒ごとに形が変わります。表示されるのは 3 行までなので、3 行目の項目はコストの後ろに続きます。`/zcar` の設定パネルはありません。詳細と削除方法は [codex/README.md](codex/README.md)（韓国語）にあります。

## アンインストール

### 一時的にオフにする

シェルで実行してから、Claude Code を再起動します。再びオンにするには `disable` を `enable` に替えます。

```
claude plugin disable zcar-statusline@zcar-statusline
```

### 完全に削除する

1. プラグインを削除します。Claude Code の中で `/plugin uninstall zcar-statusline` と入力しても削除できます。

   ```
   claude plugin uninstall zcar-statusline@zcar-statusline
   ```

   user 以外の範囲にインストールした場合は、`--scope project` または `--scope local` を付けます。

2. インストール時に追加されたマーケットプレイスを削除します。

   ```
   claude plugin marketplace remove zcar-statusline
   ```

3. `/zcar` で保存した設定は、削除後も残ります。不要なら `~/.claude/plugins/store/` にある、名前が `zcar-statusline_` で始まるファイルを削除してください。残しておくと、再インストールしたときに設定が引き継がれます。

4. 開いている Claude Code を再起動します。

`settings.json` から `statusLine` を削除していた場合、元に戻すまでステータスラインは空のままです。

## 知っておきたいこと

- **コストは推定値で、実際の請求額ではありません。** サブスクリプションの範囲内の使用分が、この金額で請求されることはありません。
- 入力トークンは応答が終わるときにまとめて集計されるため、その瞬間に速度が大きく上がることがあります。
- 会話の圧縮など、エンジンが独自に送るリクエストは `total` に含まれません。
- ステータスラインに行を追加する余裕がない場合、スキャナーや火は既存の内容の左側に並ぶか、表示されません。

## プライバシー

- **ネットワーク:** おすすめの項目だけなら、リクエストは送りません。`week-opus`、`week-sonnet`、`week-fable` のいずれかをオンにしたときだけ、Anthropic のサーバー（`api.anthropic.com`）にアカウントの使用量を問い合わせます。認証情報は Claude Code が直接付与し、プラグインからは見えません。
- **保存:** `/zcar` で選んだ設定、取得したモデル別の使用率、モデルごとに最後に使われた effort だけを、このコンピューターに保存します。
- **読み取り:** インストール前や以前の実行で使ったトークンを合算するため、現在のセッションとサブエージェントの記録ファイルを読み取り、トークン使用量だけを利用します。
- **コマンドの実行:** `branch` か `diff` がオンのとき、または設定パネルが開いているときに `git` を実行します。

## 開発

```
claude --plugin-dir .       # インストールせずにこのフォルダーから実行
claude plugin test .        # テスト
claude plugin validate .    # マニフェストとモジュールの検証
node --test codex/tests/check.mjs  # Codex 用の検査
npx -p typescript@5 tsc -p .  # 型検査。最初のコマンドを一度実行すると型ファイルが作られる
```

| ファイル | 役割 |
| --- | --- |
| **`claude/`** | **Claude Code 用** |
| `claude/hooks.json` | Claude Code が読み込むモジュールの指定 |
| `claude/register.tsx` | イベントの接続、トークンの計数、`/zcar` の実行 |
| `claude/statusline.tsx` | ターミナル用の画面の描画 |
| `claude/band.tsx` | デスクトップアプリと VS Code 用の画面の描画 |
| `claude/pane.tsx` | 設定パネルのボタンとキー操作 |
| `claude/meter.ts` | 速度の測定と光の移動 |
| `claude/totals.ts` | セッションのトークンと費用の合算 |
| `claude/facts.ts`, `claude/effort.ts` | 項目に表示する情報の収集 |
| `claude/settings.ts` | 選んだ構成の保存 |
| `claude/theme.ts` | 背景色がないときの警告色 |
| `claude/limits.ts` | モデル別の週間使用率の取得と解釈 |
| **`codex/`** | **Codex CLI 用** |
| `codex/statusline.mjs`, `codex/provider.ts` | ステータスラインを提供する MCP サーバーと画面の構成 |
| `codex/resolve.mjs` | Node が共用モジュールを見つけるための設定 |
| `codex/fire.ts` | 焚き火とろうそくを Codex の表示形式に変換 |
| `codex/mcp.json` | サーバーの起動設定 |
| **`shared/`** | **両方のプラグインが使うコード** |
| `shared/items.ts` | 追加項目の一覧と表示形式 |
| `shared/colors.ts` | 項目に付ける背景色と文字色、2 色の組み合わせ |
| `shared/layout.ts` | 項目の配置と `/zcar` の引数の解釈 |
| `shared/display.ts` | 両方の画面に共通の行、数値、警告色 |
| `shared/rate.ts` | 直近 5 秒の毎秒トークンの計算 |
| `shared/git.ts` | ブランチと変更行数の読み取り |
| `shared/scanner.ts` | スキャナーの速度、残光、色の計算 |
| `shared/campfire.ts` | 焚き火の炎、薪、火の粉の描画 |
| `shared/candle.ts` | ろうそくと炎の描画 |
| `shared/scene.ts` | 焚き火とろうそくを文字と色に変換、火の強さの計算 |
| `shared/usage.ts` | 使用量の合算と数値の表記 |
| `*/tests/` | 各フォルダーのテスト |
| `.claude-plugin/`, `.codex-plugin/`, `.agents/` | マニフェスト。インストール時にこの場所が参照されるため、ルートに置きます。 |

`--plugin-dir` で実行したときの `/zcar` の設定は、インストールしたプラグインの設定とは別に保存されます。

## ライセンス

[MIT](LICENSE)(`images/knight-rider.png` を除く。この写真は許可を得て使用しており、著作権は元の著作権者に帰属します。)

---

個人による非公式のファンプロジェクトであり、『ナイトライダー』の権利者や Anthropic、OpenAI とは関係ありません。
