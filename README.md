# zcar-statusline

**한국어** | [English](README.en.md) | [日本語](README.ja.md) | [简体中文](README.zh.md) | [Español](README.es.md) | [Português](README.pt.md) | [Français](README.fr.md) | [Deutsch](README.de.md) | [Tiếng Việt](README.vi.md)

드라마 *전격 Z작전*에 나오는 키트의 붉은 눈을 Claude Code statusline에 띄우는 플러그인입니다.
토큰을 많이 쓸수록 불빛이 빠르게 좌우로 움직이고, 세션의 총 토큰과 비용도 함께 보여줍니다.
스캐너 대신 타오르는 [모닥불이나 촛불](#모닥불과-촛불-불멍)을 켜 두고 불멍을 즐길 수도 있습니다.
모델, 컨텍스트, Git, 사용 한도 같은 항목도 골라서 표시할 수 있어 별도의 statusline 도구 없이 쓸 수 있습니다.

![스캐너의 붉은 불빛이 좌우로 움직이다가 토큰이 늘면 빨라지고, 작업이 끝나면 꺼지는 애니메이션](images/scanner.gif)

| 모닥불 `/zcar fire` | 촛불 `/zcar candle` |
| --- | --- |
| ![장작 위에서 타오르던 모닥불이 작업이 끝나자 잔불로 사그라드는 애니메이션](images/campfire.gif) | ![흔들리며 타던 촛불이 작업이 끝나자 꺼지고 심지만 붉게 남는 애니메이션](images/candle.gif) |

[![키트의 보닛에 걸터앉아 엄지를 든 데이빗 핫셀호프 (클릭하면 나무위키로 이동)](images/knight-rider.png)](https://namu.wiki/w/%EC%A0%84%EA%B2%A9%20Z%20%EC%9E%91%EC%A0%84)

- [설치](#설치)
- [설정](#설정)
- [화면 읽는 법](#화면-읽는-법)
- [Codex CLI에서 쓰기 (실험)](#codex-cli에서-쓰기-실험)
- [삭제](#삭제)
- [알아둘 점](#알아둘-점)
- [개인정보](#개인정보)
- [개발](#개발)

## 설치

### 요구 사항

- Claude Code 2.1.348 이상 권장 (이 버전에서 개발하고 테스트했습니다)
- 터미널에서 실행하는 Claude Code, 데스크톱 앱의 Code 탭 (로컬 세션) 또는 VS Code 확장
- 트루컬러를 지원하는 터미널 권장

### Claude Code 안에서 설치

```
/plugin install zcar-statusline --marketplace stepanowon/zcar-statusline
```

`Add marketplace?`라고 물으면 `y`를 누르고, 설치 범위(scope)를 선택합니다. 모든 프로젝트에서 쓰려면 user를 고르세요.

### 셸에서 설치

```
claude plugin install zcar-statusline --marketplace stepanowon/zcar-statusline
```

이미 열려 있던 Claude Code는 다시 시작해야 적용됩니다.

### 기존 버전에서 업그레이드

`/zcar`로 저장한 설정은 업그레이드해도 그대로 유지됩니다.

**Claude Code 안에서**

1. `/plugin`을 입력하고 **Marketplaces** 탭에서 `zcar-statusline`을 선택합니다.
2. **Update marketplace**를 고르면 목록을 새로 받고 플러그인도 새 버전으로 바뀝니다.
3. 열려 있는 세션에 바로 적용하려면 `/reload-plugins`를 입력합니다. 다음에 Claude Code를 시작할 때는 자동으로 적용됩니다.

같은 메뉴에서 자동 업데이트(auto-update)를 켜 두면 다음부터는 새 버전을 알아서 받습니다.

**셸에서**

아래 두 명령을 순서대로 실행한 뒤 Claude Code를 다시 시작합니다. 첫 명령은 목록만 새로 받으므로 두 번째 명령까지 실행해야 합니다.

```
claude plugin marketplace update zcar-statusline
claude plugin update zcar-statusline@zcar-statusline
```

**버전 확인**

설치된 버전은 다음 명령으로 확인합니다.

```
claude plugin list
```

## 설정

### 패널에서 고르기

Claude Code에서 `/zcar`를 입력하면 설정 패널이 열립니다. 바꾼 내용은 statusline에 바로 반영되고 다음 세션에도 유지됩니다.

| 키 | 동작 |
| --- | --- |
| ↑ ↓ 또는 Tab | 항목 이동 |
| 스페이스바 | 선택한 항목을 `꺼짐 → 1번 줄 → 2번 줄 → 3번 줄` 순서로 변경 |
| Esc | 패널 닫기 |

항목 앞의 `[1]`, `[2]`, `[3]`은 표시되는 줄 번호이고 `[ ]`는 꺼진 상태입니다. 위쪽 버튼도 화살표로 이동해 스페이스바로 누릅니다. 이 순서는 패널 위쪽에도 안내되며, 버튼 아래에는 GitHub 저장소에 스타를 줄 수 있는 링크가 있습니다.

| 버튼 | 동작 |
| --- | --- |
| `Suggested` | 추천 구성으로 바꾸기 |
| `Clear` | 추가한 항목 모두 끄기 |
| `Hide own status line` / `Show own status line` | 기존 `statusLine` 출력 숨기기 / 다시 보이기 |
| `Colors: …` | 항목에 번갈아 칠할 두 색 조합 바꾸기 |
| `Light: …` | `scanner → fire → candle` 순서로 바꾸기 |

### 명령으로 정하기

항목 이름을 적으면 그 순서대로 표시됩니다. `/`로 줄을 나누며 최대 3줄입니다.

```
/zcar model effort branch diff / context 5h 5h-reset week
```

| 명령 | 동작 |
| --- | --- |
| `/zcar` | 설정 패널 열기 |
| `/zcar <항목> … / <항목> …` | 적은 항목만 순서대로 표시 |
| `/zcar default` | 추천 구성으로 바꾸기 |
| `/zcar off` | 추가한 항목 모두 끄기 (스캐너, 모닥불, 촛불은 남습니다) |
| `/zcar fire` / `/zcar candle` / `/zcar scanner` | 모닥불 / 촛불 / 스캐너로 바꾸기 |
| `/zcar color <색> <색>` | 항목에 번갈아 칠할 두 색 정하기 |
| `/zcar color off` | 항목 색 끄기 |

패널에서 켠 항목은 줄의 맨 뒤에 붙으므로, 순서를 정하려면 명령이 편합니다.

### 모닥불과 촛불 (불멍)

`/zcar fire`를 입력하면 스캐너 대신 왼쪽 네 줄에 모닥불이 타오릅니다. 고른 항목은 오른쪽 1~3번째 줄에, `tok/s`와 총 토큰, 비용은 4번째 줄에 나옵니다. `/zcar candle`을 입력하면 폭이 절반쯤인 촛불이 켜집니다. `/zcar scanner`로 되돌립니다. 패널의 `Light` 버튼으로도 바꿀 수 있습니다.

![모닥불이 타오르는 상태 줄](images/campfire.gif)

![촛불이 타오르는 상태 줄](images/candle.gif)

- 토큰을 많이 쓸수록 불길이 높고 빨라지며, 작업이 끝나면 서서히 사그라들어 모닥불은 장작과 잔불만, 촛불은 붉은 심지만 남습니다.
- 기존 `statusLine` 출력이 함께 나오면 불 오른쪽 맨 위에 놓이고, 남은 줄에 항목이 들어갑니다.
- 쓸 수 있는 줄이 4줄보다 적으면 불도 작아집니다.
- Codex CLI에서는 `~/.codex/zcar.json`의 `light`로 고릅니다. Codex가 상태 줄을 세 줄까지만 보여 주어 세 줄 크기로 나옵니다.

### 항목 색

두 가지 색을 고르면 항목마다 배경색과 그 배경에 맞춘 글자색이 번갈아 칠해지고, 구분선 `|`은 사라집니다. 맨 아랫줄의 `tok/s`, `total`, 비용에도 똑같이 적용됩니다. 기본값은 `amber + blue`이고, 이전 버전에서 저장한 설정에 색이 없으면 꺼진 상태를 유지합니다. 패널의 `Colors` 버튼을 누를 때마다 다음 조합으로 바뀝니다.

`amber + blue → cyan + pink → teal + purple → amber + purple → teal + pink → cyan + purple → off → amber + blue`

명령으로는 아무 두 색이나 고를 수 있습니다. 밝은 배경(어두운 글자)인 `cyan`, `teal`, `amber`와 짙은 배경(밝은 글자)인 `blue`, `purple`, `pink`에서 하나씩 고르면 가장 잘 구분됩니다.

```
/zcar color teal pink
```

사용률 경고(노란색, 빨간색)와 `diff`의 초록색, 빨간색은 배경에 맞춘 색조의 글자색으로 유지됩니다. `NO_COLOR`를 설정한 터미널에서는 색을 칠하지 않습니다.

### 고를 수 있는 항목

| 이름 | 표시 내용 | 예 |
| --- | --- | --- |
| `model` | 모델 | `Opus 5.5` |
| `effort` | Thinking effort | `effort high` |
| `context` | 컨텍스트 사용량과 비율 | `ctx 46.0k/200k 23%` |
| `branch` | Git 브랜치 | `git main` |
| `diff` | 커밋하지 않은 변경 (추적 중인 파일) | `+81 -45` |
| `5h` / `5h-reset` | 5시간 블록 사용률 / 초기화까지 남은 시간 | `5h 7%` / `5h reset 1h 28m` |
| `week` / `week-reset` | 주간 사용률 / 초기화까지 남은 시간 | `week 5%` / `week reset 3d 4h` |
| `week-opus` / `week-sonnet` / `week-fable` | 모델별 주간 사용률 | `week opus 12%` |
| `cwd` | 작업 폴더 | `~/app` |
| `tokens` | 세션의 입력(캐시 쓰기 포함) / 출력 / 캐시 읽기 토큰 | `in 5.2k out 613 cached 39.8k` |
| `cache-hit` | 입력 중 캐시에서 읽은 비율 | `cache hit 93%` |
| `duration` | 세션 경과 시간 | `session 1h 5m` |
| `turns` | 보낸 프롬프트 수 | `prompts 12` |
| `version` | Claude Code 버전 | `v2.1.348` |

추천 구성은 `model effort branch diff cwd / context 5h 5h-reset week week-reset`입니다.

### 항목이 보이지 않을 때

- **아직 값을 모르는 경우:** 값이 없는 항목은 숨깁니다. `context`는 첫 응답 뒤에 나타납니다. `effort`는 설정된 값이나 그 모델에서 마지막으로 쓴 값을 먼저 보여 주고, 둘 다 없으면 첫 요청 뒤에 나타납니다.
- **자리가 부족한 경우:** statusline은 모두 합쳐 5줄까지입니다. 기존 `statusLine`이 3줄이면 스캐너 외에 1줄만 더 들어가고, 넘치면 뒤쪽 줄부터 숨겨집니다. 패널의 `Hide own status line`으로 자리를 만들 수 있습니다.
- **모델 전용 한도가 없는 경우:** `week-opus`, `week-sonnet`, `week-fable`은 계정에 그 모델 전용 주간 한도가 있을 때만 나옵니다.
- **구독 요금제가 아닌 경우:** `5h`와 `week` 계열은 claude.ai 구독으로 로그인했을 때만 나옵니다.

사용률은 60%부터 노란색, 85%부터 빨간색입니다. 값은 요청 전후와 10초마다 갱신되고, 모델별 주간 사용률은 5분에 한 번 이하로 조회합니다.

### 속도와 색 바꾸기

저장소를 내려받아 아래 상수를 바꾸고 `claude --plugin-dir <폴더>`로 실행합니다.

| 상수 | 기본값 | 의미 |
| --- | --- | --- |
| `shared/rate.ts`의 `WINDOW_MS` | `5000` | 속도를 정하는 집계 시간 (밀리초) |
| `shared/scanner.ts`의 `TRACK_CELLS` | `24` | 스캐너 폭 (칸) |
| `shared/scanner.ts`의 `MIN_SPEED` / `MAX_SPEED` | `4` / `44` | 최저 / 최고 속도 (초당 칸) |
| `shared/scanner.ts`의 `MAX_RATE` | `5000` | 스캐너가 최고 속도에 도달하는 `tok/s` |
| `shared/scene.ts`의 `BASE_HEAT` | `0.75` | 작업 중 토큰이 없을 때의 불 세기 (0~1) |
| `shared/scene.ts`의 `MIN_PACE` / `MAX_PACE` | `0.8` / `1.7` | 불꽃이 움직이는 빠르기 |
| `shared/scene.ts`의 `MAX_RATE` | `5000` | 불이 가장 커지는 `tok/s` |
| `shared/campfire.ts`의 `columns` | `13` | 모닥불 폭 (칸) |

스캐너 색은 `shared/scanner.ts`의 `LAMP`(램프)와 `HOUSING`(램프 뒤로 번지는 빛)에서, 불꽃 색은 `shared/scene.ts`의 `FLAME`에서 바꿀 수 있습니다.

## 화면 읽는 법

![모델, effort, Git, 컨텍스트, 사용 한도, 토큰 내역이 배경색과 함께 세 줄로 나오고 그 아래에 붉은 스캐너와 초당 토큰 수, 총 토큰, 비용이 표시된 상태 줄](images/color-snapshot.png)

| 표시 | 의미 |
| --- | --- |
| 스캐너 | 최근 5초 동안 쓴 토큰이 많을수록 빠르게 움직입니다. 작업이 끝나면 느려지다가 꺼집니다. |
| 모닥불, 촛불 | 최근 5초 동안 쓴 토큰이 많을수록 불길이 높고 빨라집니다. 작업이 끝나면 사그라듭니다. |
| `1.2k tok/s` | 최근 5초의 초당 평균 토큰 수. 쉬고 있을 때는 `idle`로 표시됩니다. |
| `total 2.73M tok` | 이번 세션에서 쓴 총 토큰 수 |
| `~$3.41` | 이번 세션의 비용 추정치. `/cost`와 같은 값입니다. |

`NO_COLOR` 환경 변수로 색을 끈 터미널에서는 밝기를 문자 농담으로 표시합니다. 모닥불과 촛불도 같습니다.

![색 없이 문자 농담으로 그린 스캐너가 작업 중에 움직이는 상태 줄](images/no-color-snapshot.png)

### 스캐너 속도와 불의 세기

| 최근 5초 평균 | 스캐너 속도 | 모닥불, 촛불 세기 |
| --- | --- | --- |
| 0 tok/s (도구 실행 등 작업 중) | 초당 4칸 | 75% |
| 60 tok/s | 초당 약 23칸 | 약 87% |
| 700 tok/s | 초당 약 35칸 | 약 94% |
| 5,000 tok/s 이상 | 초당 44칸 (최고 속도) | 100% |

### 집계 기준

| 토큰 종류 | `tok/s` | `total` |
| --- | :---: | :---: |
| 입력 | ✓ | ✓ |
| 캐시 쓰기 | ✓ | ✓ |
| 출력 | ✓ | ✓ |
| 캐시 읽기 | | ✓ |

- 서브에이전트가 쓴 토큰도 포함됩니다.
- 캐시 읽기는 요청마다 대화 전체가 다시 잡히므로 `tok/s`에서 뺐습니다. 넣으면 스캐너가 늘 최고 속도로 움직입니다.
- 생성 중인 출력은 글자 수로 추정하고, 응답이 끝나면 API가 알려준 값으로 보정합니다.

## Codex CLI에서 쓰기 (실험)

같은 저장소를 Codex CLI 플러그인으로도 설치할 수 있습니다. Codex의 사용자 지정 상태 줄은 아직 실험 기능이라 바뀔 수 있습니다.
Codex CLI 0.173 이상과 Node.js 22.18 이상이 필요합니다.

```
codex features enable tui_extensions_statusline
codex plugin marketplace add stepanowon/zcar-statusline
codex plugin add zcar-statusline@zcar-statusline
```

Codex를 다시 시작하고 `/statusline` → **Choose a status line provider** → **zcar statusline**을 선택합니다.

표시할 항목은 `~/.codex/zcar.json`에서 바꿉니다. `/`로 줄을 나누며, 저장하면 1초쯤 뒤에 반영됩니다.

```json
{
  "items": "model effort branch / context 5h week",
  "colors": "amber blue",
  "light": "fire"
}
```

| 항목 | 표시 내용 |
| --- | --- |
| `model` | 모델 |
| `effort` | 추론 강도 |
| `context` | 컨텍스트 사용량과 비율 |
| `branch` | Git 브랜치 |
| `diff` | 커밋하지 않은 변경의 추가·삭제 줄 수 |
| `5h` | 5시간 한도 사용률 |
| `5h-reset` | 5시간 한도 초기화까지 남은 시간 |
| `week` | 주간 한도 사용률 |
| `week-reset` | 주간 한도 초기화까지 남은 시간 |
| `cwd` | 작업 폴더 |
| `tokens` | 입력·출력·캐시 토큰 |
| `cache-hit` | 캐시 적중률 |
| `duration` | 대화를 만든 뒤 지난 시간 |
| `version` | Codex 버전 |

- 색상: `cyan teal amber blue purple pink` 중 서로 다른 두 가지 또는 `off`
- 불빛(`light`): `scanner`(기본값), `fire`(모닥불), `candle`(촛불)
- 항목이나 색상 이름이 틀리면 두 번째 항목 줄 자리에 `zcar: Unknown item: …` 같은 안내가 나옵니다. 항목이 틀렸을 때는 추천 구성이 대신 표시됩니다.
- Codex가 값을 보내지 않은 항목은 자동으로 빠집니다.

![Codex CLI에서 모닥불이 타오르는 세 줄짜리 상태 줄](images/codex-campfire.png)

![Codex CLI에서 촛불이 타오르는 세 줄짜리 상태 줄](images/codex-candle.png)

Codex가 상태 줄을 1초에 한 번만 다시 그려서, 스캐너의 불빛은 토큰을 쓰는 동안 일정한 속도로 끊어지듯 움직이고 모닥불과 촛불은 1초마다 모양이 바뀝니다. 상태 줄은 세 줄까지만 보이므로 세 번째 줄의 항목은 비용 뒤에 이어집니다. `/zcar` 설정 창은 없습니다. 자세한 내용과 삭제 방법은 [codex/README.md](codex/README.md)에 있습니다.

## 삭제

### 잠시 끄기

셸에서 실행한 뒤 Claude Code를 다시 시작합니다. 다시 켜려면 `disable`을 `enable`로 바꿉니다.

```
claude plugin disable zcar-statusline@zcar-statusline
```

### 완전히 삭제

1. 플러그인을 삭제합니다. Claude Code 안에서는 `/plugin uninstall zcar-statusline`을 입력해도 됩니다.

   ```
   claude plugin uninstall zcar-statusline@zcar-statusline
   ```

   user가 아닌 범위에 설치했다면 `--scope project` 또는 `--scope local`을 붙입니다.

2. 설치할 때 추가된 마켓플레이스를 삭제합니다.

   ```
   claude plugin marketplace remove zcar-statusline
   ```

3. `/zcar`로 저장한 설정은 삭제 후에도 남습니다. 필요 없으면 `~/.claude/plugins/store/`에서 `zcar-statusline_`로 시작하는 파일을 지웁니다. 남겨 두면 다시 설치했을 때 설정이 이어집니다.

4. 열려 있는 Claude Code를 다시 시작합니다.

`settings.json`에서 `statusLine`을 지웠다면 되돌리기 전까지 statusline이 비어 있습니다.

## 알아둘 점

- **비용은 추정치이며 실제 청구 금액이 아닙니다.** 구독 요금제 안에서 쓴 만큼은 이 금액으로 청구되지 않습니다.
- 입력 토큰은 응답이 끝날 때 한꺼번에 집계되므로, 그 순간 속도가 확 올라갈 수 있습니다.
- 대화 압축처럼 엔진이 따로 보내는 요청은 `total`에 포함되지 않습니다.
- statusline에 줄을 추가할 공간이 없으면 스캐너나 불이 기존 내용의 왼쪽에 붙거나 표시되지 않습니다.

## 개인정보

- **네트워크:** 기본 구성에서는 요청을 보내지 않습니다. `week-opus`, `week-sonnet`, `week-fable` 중 하나를 켰을 때만 Anthropic 서버(`api.anthropic.com`)에 계정의 사용량을 조회합니다. 로그인 정보는 Claude Code가 직접 붙이며 플러그인은 볼 수 없습니다.
- **저장:** `/zcar`로 고른 설정, 조회한 모델별 사용률, 모델별로 마지막에 쓴 effort만 이 컴퓨터에 저장합니다.
- **읽기:** 설치 전이나 이전 실행에서 쓴 토큰을 합산하려고 현재 세션과 서브에이전트의 기록 파일을 읽으며, 그중 토큰 사용량만 사용합니다.
- **명령 실행:** `branch`나 `diff`가 켜져 있거나 설정 패널이 열려 있으면 `git`을 실행합니다.

## 개발

```
claude --plugin-dir .       # 설치하지 않고 이 폴더에서 실행
claude plugin test .        # 테스트
claude plugin validate .    # 매니페스트와 모듈 검증
node --test codex/tests/check.mjs  # Codex용 검사
npx -p typescript@5 tsc -p .  # 타입 검사. 첫 명령을 한 번 실행해야 타입 파일이 생김
```

| 파일 | 역할 |
| --- | --- |
| **`claude/`** | **Claude Code용** |
| `claude/hooks.json` | Claude Code가 불러올 모듈 지정 |
| `claude/register.tsx` | 이벤트 연결, 토큰 세기, `/zcar` 실행 |
| `claude/statusline.tsx` | 터미널용 화면 그리기 |
| `claude/band.tsx` | 데스크톱 앱과 VS Code용 화면 그리기 |
| `claude/pane.tsx` | 설정 패널의 버튼과 키 조작 |
| `claude/meter.ts` | 속도 측정과 불빛 이동 |
| `claude/totals.ts` | 세션의 토큰과 비용 합산 |
| `claude/facts.ts`, `claude/effort.ts` | 항목에 표시할 정보 수집 |
| `claude/settings.ts` | 고른 구성 저장 |
| `claude/theme.ts` | 배경색이 없을 때의 경고 색 |
| `claude/limits.ts` | 모델별 주간 사용률 조회와 해석 |
| **`codex/`** | **Codex CLI용** |
| `codex/statusline.mjs`, `codex/provider.ts` | 상태 줄을 제공하는 MCP 서버와 화면 구성 |
| `codex/fire.ts` | 모닥불과 촛불을 Codex 화면 형식으로 옮기기 |
| `codex/resolve.mjs` | Node가 공용 모듈을 찾게 하는 설정 |
| `codex/mcp.json` | 서버 실행 설정 |
| **`shared/`** | **두 플러그인이 함께 쓰는 코드** |
| `shared/items.ts` | 추가 항목의 목록과 표시 형식 |
| `shared/colors.ts` | 항목에 칠하는 배경색, 글자색과 두 색 조합 |
| `shared/layout.ts` | 항목 배치와 `/zcar` 인자 해석 |
| `shared/display.ts` | 두 화면에 공통인 줄, 수치, 경고 색 |
| `shared/rate.ts` | 최근 5초의 초당 토큰 계산 |
| `shared/git.ts` | 브랜치와 변경 줄 수 읽기 |
| `shared/scanner.ts` | 스캐너의 속도, 잔광, 색 계산 |
| `shared/campfire.ts` | 모닥불의 불꽃, 장작, 불씨 그리기 |
| `shared/candle.ts` | 촛불의 불꽃과 초 그리기 |
| `shared/scene.ts` | 모닥불과 촛불을 문자와 색으로 옮기기, 불의 세기 |
| `shared/usage.ts` | 사용량 합산과 숫자 표기 |
| `*/tests/` | 각 폴더의 테스트 |
| `.claude-plugin/`, `.codex-plugin/`, `.agents/` | 매니페스트. 설치할 때 이 위치를 찾으므로 루트에 둡니다. |

`--plugin-dir`로 실행할 때의 `/zcar` 설정은 설치한 플러그인의 설정과 따로 저장됩니다.

## 라이선스

[MIT](LICENSE) (`images/knight-rider.png` 제외. 이 사진은 허락을 받아 사용했으며 저작권은 원저작권자에게 있습니다.)

---

개인이 만든 비공식 팬 프로젝트이며, *전격 Z작전(Knight Rider)*의 권리자나 Anthropic, OpenAI와 관련이 없습니다.
