# zcar-statusline

**한국어** | [English](README.en.md) | [日本語](README.ja.md) | [简体中文](README.zh.md) | [Español](README.es.md) | [Português](README.pt.md) | [Français](README.fr.md) | [Deutsch](README.de.md) | [Tiếng Việt](README.vi.md)

<a href="https://namu.wiki/w/%EC%A0%84%EA%B2%A9%20Z%20%EC%9E%91%EC%A0%84"><img src="images/knight-rider.png" alt="키트의 보닛에 걸터앉아 엄지를 든 데이빗 핫셀호프 (클릭하면 나무위키로 이동)" width="270" align="left"></a>
드라마 *전격 Z작전*에 나오는 키트의 붉은 눈을 Claude Code statusline에 띄우는 플러그인입니다.
토큰을 많이 쓸수록 불빛이 빠르게 좌우로 움직이고, 세션의 총 토큰과 비용도 함께 보여줍니다.
처음에는 스캐너를 단 자동차가 나옵니다. 그 대신 스캐너만 띄우거나 타오르는 모닥불과 촛불, 키보드를 치는 고양이, 뒤뚱거리는 펭귄, 파도, 로켓, 직접 쓴 문구가 흐르는 전광판을 [골라 켤 수도](#불빛-고르기) 있습니다.
모델, 컨텍스트, Git, 사용 한도 같은 항목도 골라서 표시할 수 있어 별도의 statusline 도구 없이 쓸 수 있습니다.

<br clear="left"><br>

| 기본 · 자동차 `/zcar car` 또는 `/zcar kitt` |
| :---: |
| ![자동차 앞부분의 불빛이 좌우로 움직이다가 작업이 끝나자 꺼지는 애니메이션](images/kitt.gif) |
| **스캐너 `/zcar scanner`** |
| ![스캐너의 붉은 불빛이 좌우로 움직이다가 토큰이 늘면 빨라지고, 작업이 끝나면 꺼지는 애니메이션](images/scanner.gif) |

| 모닥불<br>`/zcar fire` | 촛불<br>`/zcar candle` | 파도<br>`/zcar wave` | 로켓<br>`/zcar rocket` |
| :---: | :---: | :---: | :---: |
| ![장작 위에서 타오르던 모닥불이 작업이 끝나자 잔불로 사그라드는 애니메이션](images/campfire.gif) | ![흔들리며 타던 촛불이 작업이 끝나자 꺼지고 심지만 붉게 남는 애니메이션](images/candle.gif) | ![잔잔하던 바다에 파도가 높아졌다가 작업이 끝나자 가라앉는 애니메이션](images/wave.gif) | ![발사대의 로켓이 불꽃을 뿜으며 날다가 작업이 끝나자 내려앉는 애니메이션](images/rocket.gif) |
| **펭귄**<br>`/zcar penguin` | **고양이**<br>`/zcar cat` | **강아지**<br>`/zcar puppy` | **부엉이**<br>`/zcar owl` |
| ![펭귄이 빙판 위를 뒤뚱뒤뚱 걷다가 작업이 끝나자 가운데에 서는 애니메이션](images/penguin.gif) | ![자던 고양이가 키보드를 두드리다가 작업이 끝나자 다시 잠드는 애니메이션](images/cat.gif) | ![공 옆에서 자던 강아지가 튀는 공을 쫓아 달리다가 작업이 끝나자 다시 잠드는 애니메이션](images/puppy.gif) | ![나뭇가지에서 자던 부엉이가 깨어나 고개를 돌려 살피다가 작업이 끝나자 다시 잠드는 애니메이션](images/owl.gif) |
| **커피잔**<br>`/zcar coffee` | **어항**<br>`/zcar fish` | **기차**<br>`/zcar train` | **전광판**<br>`/zcar sign` |
| ![식은 커피에서 김이 오르고 끓어 넘치다가 작업이 끝나자 잦아드는 애니메이션](images/coffee.gif) | ![바닥에서 쉬던 물고기가 헤엄치다가 작업이 끝나자 다시 바닥으로 내려가는 애니메이션](images/fish.gif) | ![서 있던 증기 기관차가 연기를 뿜으며 달리다가 작업이 끝나자 멈추는 애니메이션](images/train.gif) | ![직접 쓴 두 줄 문구가 아래, 위, 왼쪽, 오른쪽으로 지나가는 전광판 애니메이션](images/sign-ko.gif) |

- [설치](#설치)
- [설정](#설정)
- [화면 읽는 법](#화면-읽는-법)
- [Codex CLI에서 쓰기 (실험)](#codex-cli에서-쓰기-실험)
- [Antigravity CLI에서 쓰기 (실험)](#antigravity-cli에서-쓰기-실험)
- [삭제](#삭제)
- [알아둘 점](#알아둘-점)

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

새 버전이 나오면 zcar가 알려 줍니다. 버전마다 한 번 토스트를 띄우고, 업데이트하기 전까지 `/zcar` 패널 위쪽에 업데이트 방법을 보여 줍니다. 버전은 GitHub에 있는 `plugin.json`에서 하루에 한 번만 확인하며, `CLAUDE_CODE_DISABLE_NONESSENTIAL_TRAFFIC`를 설정하면 확인하지 않습니다.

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
| 스페이스바 | 선택한 항목을 `꺼짐 → 1번 줄 → 2번 줄 → 3번 줄 → 4번 줄` 순서로 변경 |
| ← → | 선택한 항목을 줄 안에서 앞뒤로 이동 (버튼에서는 버튼 사이 이동) |
| Esc | 패널 닫기 |

항목 앞의 `[1]`~`[4]`는 표시되는 줄 번호이고 `[ ]`는 꺼진 상태입니다. 위쪽 버튼도 화살표로 이동해 스페이스바로 누릅니다. 이 순서는 패널 위쪽에도 안내되며, 버튼 아래에는 GitHub 저장소에 스타를 줄 수 있는 링크가 있습니다. GitHub CLI(`gh`)에 로그인되어 있으면 패널을 열 때 스타 여부를 확인하고, 아직 주지 않았다면 링크 대신 `★ GitHub에서 스타 주기` 버튼이 나옵니다. 스타는 이 버튼을 눌렀을 때만 추가됩니다.

| 버튼 | 동작 |
| --- | --- |
| `추천 구성` | 추천 구성으로 바꾸기 |
| `추가 항목 모두 끄기` | 추가한 항목 모두 끄기 (기존 `statusLine` 출력은 남습니다) |
| `기존 상태 줄 숨기기` / `기존 상태 줄 보이기` | 기존 `statusLine` 출력 숨기기 / 다시 보이기 |
| `색: …` | 항목에 번갈아 칠할 두 색 조합 바꾸기 |
| `불빛: …` | `kitt → fire → candle → wave → rocket → penguin → cat → puppy → owl → coffee → fish → train → sign → scanner` 순서로 바꾸기 |
| `완료 알림(1분 이상): …` | 긴 작업의 완료 알림 켜기 / 끄기 |
| `언어: …` | `auto`(시스템 언어)와 9개 언어를 차례로 바꾸기 |

### 명령으로 정하기

항목 이름을 적으면 그 순서대로 표시됩니다. `/`로 줄을 나누며 최대 4줄입니다. 4번 줄의 항목은 맨 아랫줄의 `tok/s`, `total`, 비용 오른쪽에 이어서 나옵니다. 중간 줄을 비우려면 `/zcar model / / / cwd duration`처럼 `/`만 적습니다. 터미널이 좁으면 오른쪽 끝부터 잘립니다.

```
/zcar model effort branch diff / context 5h 5h-reset week
```

| 명령 | 동작 |
| --- | --- |
| `/zcar` | 설정 패널 열기 |
| `/zcar <항목> … / <항목> …` | 적은 항목만 순서대로 표시 |
| `/zcar default` | 추천 구성으로 바꾸기 |
| `/zcar off` | 추가한 항목 모두 끄기 (스캐너, 모닥불, 촛불은 남습니다) |
| `/zcar kitt` / `/zcar car` | 스캐너를 단 자동차로 바꾸기 |
| `/zcar fire` / `/zcar candle` / `/zcar scanner` | 모닥불 / 촛불 / 스캐너로 바꾸기 |
| `/zcar wave` / `/zcar rocket` / `/zcar penguin` | 파도 / 로켓 / 펭귄으로 바꾸기 |
| `/zcar cat` | 고양이로 바꾸기 |
| `/zcar puppy` | 강아지로 바꾸기 |
| `/zcar owl` | 부엉이로 바꾸기 |
| `/zcar coffee` / `/zcar fish` / `/zcar train` | 커피잔 / 어항 / 기차로 바꾸기 |
| `/zcar sign 첫 줄 / 둘째 줄` | 직접 쓴 문구를 전광판으로 띄우기 |
| `/zcar effect` / `/zcar effect on` / `/zcar effect off` | 불빛의 형상을 프롬프트 위로 불러내기 / 들여보내기 |
| `/zcar backdrop` / `/zcar backdrop on` / `/zcar backdrop off` | 선택한 불빛의 배경을 대화 뒤에 펼치기 / 걷기 |
| `/zcar color <색> <색>` | 항목에 번갈아 칠할 두 색 정하기 |
| `/zcar color off` | 항목 색 끄기 |
| `/zcar lang <언어>` | 설정 화면의 언어 바꾸기 |
| `/zcar lang auto` | 시스템 언어 따르기 |
| `/zcar notify on` / `/zcar notify off` | 1분 이상 걸린 작업이 끝나면 알리기 / 알리지 않기 (기본값은 꺼짐) |

`/zcar notify on`을 입력하면 1분 이상 걸린 작업이 끝날 때 토스트를 띄우고, Claude Code에 설정된 알림 채널(`preferredNotifChannel`)로도 알립니다. 터미널과 설정에 따라 데스크톱 알림이 뜨거나 벨이 울리며, 알림을 지원하지 않는 터미널에서는 토스트만 나옵니다. 걸린 시간에는 응답을 기다린 시간도 포함됩니다.

패널에서 켠 항목은 줄의 맨 뒤에 붙고, ← →로 순서를 바꿀 수 있습니다. 전체 순서를 한 번에 정하려면 명령이 편합니다.

### 언어

설정 패널, `/zcar` 명령의 설명과 응답, 새 버전 알림은 시스템 언어로 나옵니다. 지원하지 않는 언어면 영어로 나옵니다. 직접 고르려면 `/zcar lang ko`처럼 입력합니다. 고를 수 있는 언어는 `en`, `ko`, `ja`, `zh`, `es`, `pt`, `fr`, `de`, `vi`이고, `/zcar lang`만 입력하면 현재 언어를 보여 줍니다. 상태 줄의 짧은 라벨(`ctx`, `5h reset` 등)과 `/zcar`에 입력하는 이름은 언어와 관계없이 영어입니다.

### 불빛 고르기

처음 설치하면 스캐너를 단 자동차가 왼쪽 네 줄에 나옵니다. `/zcar fire`를 입력하면 자동차 대신 왼쪽 네 줄에 모닥불이 타오릅니다. 고른 항목은 오른쪽 1~3번째 줄에, 세션 상태와 `tok/s`, 총 토큰, 비용은 4번째 줄에 나오고 4번 줄 항목이 그 뒤에 이어집니다. `/zcar candle`을 입력하면 폭이 절반쯤인 촛불이 켜집니다. `/zcar scanner`를 입력하면 맨 아랫줄에 스캐너만 나오고, `/zcar kitt`로 자동차로 되돌립니다. 패널의 `불빛` 버튼으로도 바꿀 수 있습니다.

| 불빛 | 쉴 때 | 작업 중 | 토큰을 많이 쓸 때 |
| --- | --- | --- | --- |
| 자동차 `/zcar kitt` | 불빛이 꺼진 채 서 있음 | 앞부분의 불빛이 좌우로 움직임 | 불빛이 빨라짐 |
| 모닥불 `/zcar fire` | 장작과 잔불만 남음 | 타오름 | 불길이 높고 빨라짐 |
| 촛불 `/zcar candle` | 붉은 심지만 남음 | 흔들리며 타오름 | 불꽃이 높고 빨라짐 |
| 파도 `/zcar wave` | 잔잔함 | 물결침 | 높고 빠르게 물보라를 일으킴 |
| 로켓 `/zcar rocket` | 발사대에 서 있음 | 날아오름 | 불꽃이 길어짐 |
| 펭귄 `/zcar penguin` | 빙판 가운데에 서 있음 | 뒤뚱거리며 좌우로 걸어 다님 | 날개를 파닥이고 눈이 더 많이 내림 |
| 고양이 `/zcar cat` | 엎드려 잠 | 키보드를 두드림 | 꼬리를 세우고 더 빨리 두드림 |
| 강아지 `/zcar puppy` | 공 옆에 엎드려 잠 | 튀는 공을 쫓아 달림 | 혀를 내밀고, 공이 더 높이 튐 |
| 부엉이 `/zcar owl` | 나뭇가지에 앉아 잠 | 고개를 돌려 좌우를 살핌 | 눈을 크게 뜨고 날개를 퍼덕임 |
| 커피잔 `/zcar coffee` | 식은 커피가 담겨 있음 | 김이 모락모락 남 | 거품이 끓어 넘침 |
| 어항 `/zcar fish` | 물고기가 바닥에서 쉼 | 좌우로 헤엄침 | 더 빨리 헤엄치고 공기 방울이 많아짐 |
| 기차 `/zcar train` | 역에 서 있음 | 연기를 뿜으며 달림 | 빨라지고 연기가 길어짐 |

`/zcar sign 오늘도 화이팅 / 버그 없는 하루`처럼 입력하면 직접 쓴 문구가 전광판에 나옵니다. 작업 중에는 두 줄이 함께 아래, 위, 왼쪽, 오른쪽으로 차례로 지나가며 가운데에서 잠시 멈추고, 쉴 때는 가운데에 서 있습니다. 두 줄은 [항목 색](#항목-색)의 두 색으로 칠해지며, 다른 불빛과 달리 상태에 따라 색이 바뀌지 않습니다. 한 줄은 최대 30칸(한글은 15자)이고, 한 줄만 적어도 됩니다. `/zcar sign`은 저장된 문구를 다시 띄웁니다.

두 줄로 쓸 때는 `sign` 뒤에 문구를 적고, 줄을 나눌 곳에 앞뒤를 띄운 `/`를 하나 넣습니다.

```
/zcar sign 오늘도 화이팅 / 버그 없는 하루
```

쉼표는 줄을 나누지 않고 문구에 그대로 나오며, 따옴표는 필요 없습니다. `sign`을 빼면 문구를 항목 이름으로 읽어 `알 수 없는 항목` 오류가 납니다.

- 기존 `statusLine` 출력이 함께 나오면 그림 오른쪽 맨 위에 놓이고, 남은 줄에 항목이 들어갑니다.
- 쓸 수 있는 줄이 4줄보다 적으면 그림도 작아집니다.
- Codex CLI에서는 `$zcar`로 고릅니다. Codex가 상태 줄을 세 줄까지만 보여 주어 세 줄 크기로 나옵니다.
- Antigravity CLI에서는 `/zcar`로 고릅니다. Claude Code와 같은 네 줄 크기로 나옵니다.

고른 불빛의 형상이 프롬프트 위로 나와 저마다 다르게 움직입니다. 자동차는 달리다 터보 점프를 하고, 고양이는 멈췄다 뛰었다 하며 털실을 쫓고, 강아지는 튀는 공을 따라 달리고, 펭귄은 뒤뚱뒤뚱 걷다가 배로 미끄러집니다. 로켓은 별 사이를 날고, 기차는 연기를 뿜으며 지나가고, 돌고래는 파도에서 뛰어오르고, 불꽃은 촛불을 차례로 켭니다. 부엉이는 날아와 나뭇가지에 앉아 좌우를 살핀 뒤 다시 날아갑니다. 토큰 사용량과 상관없이 일정한 속도로 움직이고, 불빛을 바꾸면 형상도 바뀝니다. 처음부터 켜져 있으며, `/zcar effect`로 끕니다. 끄는 방법은 형상 바로 아래에도 나옵니다. 그림은 상태 줄의 불빛과 같은 점 그림이고, 색을 끈 터미널에서는 눈과 창문 등을 비워 둔 실루엣으로 그립니다. 안내 한 줄을 포함해 최대 여덟 줄을 쓰고, 여섯 줄이 안 되면 나오지 않습니다. 터미널에서만 나오고 패널에는 버튼이 없습니다.

![프롬프트 위에서 점으로 그린 자동차가 좌우로 달리다 뛰어오르고, 그 아래 오른쪽에 Toggle Effect : /zcar effect 안내가 나오는 애니메이션](images/effect.gif)

![점으로 그린 부엉이가 프롬프트 위로 날아와 나뭇가지에 앉아 좌우를 살핀 뒤 다시 날아가는 애니메이션](images/effect-owl.gif)

### 대화 배경

데스크톱 앱의 Code 탭에서는 고른 불빛에 어울리는 움직이는 장면이 대화 뒤에 펼쳐집니다. 모닥불은 텐트가 있는 밤 숲, 어항은 바닷속, 기차는 산속 돌다리가 되고, 전광판에는 직접 쓴 문구가 나옵니다. 불빛을 바꾸면 배경도 바뀝니다. 새로 설치하면 처음부터 켜져 있고, `/zcar backdrop`을 입력할 때마다 꺼지고 켜집니다. 이 명령은 배경 오른쪽 위에도 적혀 있습니다. 선택은 다음 세션에도 유지되며, 이전 버전에서 저장한 설정이 있으면 그 설정을 그대로 따릅니다. 터미널과 VS Code에서는 나오지 않습니다.

장면이 모두 어두워서 켜져 있는 동안 앱이 다크 모드로 표시됩니다. 앱의 테마는 한 번에 하나뿐이라 다른 플러그인의 테마를 대신합니다. 그 테마는 배경을 끄고 새 세션을 열면 돌아옵니다.

![14가지 배경이 명령과 함께 하나씩 옆으로 넘어가는 애니메이션](images/backdrops.webp)

<details>
<summary>전체 보기</summary>

![불빛 14가지의 배경: 도시의 붉은 빛, 사막 도로의 검은 차, 모닥불, 촛불, 등대 앞의 돌고래, 로켓, 펭귄, 지붕 위 고양이, 강아지, 부엉이, 커피잔, 물고기, 증기 기관차, 전광판](images/backdrops.png)

</details>

### 항목 색

두 가지 색을 고르면 항목마다 배경색과 그 배경에 맞춘 글자색이 번갈아 칠해지고, 구분선 `|`은 사라집니다. 맨 아랫줄의 `tok/s`, `total`, 비용에도 똑같이 적용됩니다. 기본값은 `amber + blue`이고, 이전 버전에서 저장한 설정에 색이 없으면 꺼진 상태를 유지합니다. 패널의 `색` 버튼을 누를 때마다 다음 조합으로 바뀝니다.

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
| `context` | 컨텍스트 사용량과 비율 | `ctx 230.0k/1M 23%` |
| `branch` | Git 브랜치 | `git main` |
| `diff` | 커밋하지 않은 변경 (추적 중인 파일) | `+81 -45` |
| `5h` / `5h-reset` | 5시간 블록 사용률 / 초기화까지 남은 시간 | `5h 7%` / `5h reset 1h 28m` |
| `week` / `week-reset` | 주간 사용률 / 초기화까지 남은 시간 | `week 5%` / `week reset 3d 4h` |
| `5h-pace` / `week-pace` | 한도 구간이 시작된 뒤의 평균 속도로 계속 쓸 때의 예측: 초기화 전에 바닥나면 바닥날 때까지 남은 시간, 아니면 초기화 시점의 사용률 (구간의 처음 5% 동안은 `--`) | `5h pace ~64%` / `5h pace out in 1h 20m` |
| `week-opus` / `week-sonnet` / `week-fable` | 모델별 주간 사용률 | `week opus 12%` |
| `cwd` | 작업 폴더 | `~/app` |
| `tokens` | 세션의 입력(캐시 쓰기 포함) / 출력 / 캐시 읽기 토큰 | `in 5.2k out 613 cached 39.8k` |
| `cache-hit` | 입력 중 캐시에서 읽은 비율 | `cache hit 93%` |
| `duration` | 세션 경과 시간 | `session 1h 5m` |
| `turns` | 보낸 프롬프트 수 | `prompts 12` |
| `version` | Claude Code 버전 | `v2.1.348` |

추천 구성은 `model effort branch diff cwd / context 5h 5h-reset week week-reset`입니다.

### 값이 `--`이거나 항목이 보이지 않을 때

- **아직 값을 모르는 경우:** 항목은 제자리에 초기값으로 나옵니다. 세는 값은 `0`, 아직 알 수 없는 값은 `--`입니다. `context`는 첫 응답 뒤에 채워집니다. `effort`는 설정된 값이나 그 모델에서 마지막으로 쓴 값을 먼저 보여 주고, 둘 다 없으면 첫 요청 뒤에 채워집니다.
- **자리가 부족한 경우:** statusline은 모두 합쳐 5줄까지입니다. 기존 `statusLine`이 3줄이면 스캐너 외에 1줄만 더 들어가고, 넘치면 뒤쪽 줄부터 숨겨집니다. 패널의 `기존 상태 줄 숨기기`로 자리를 만들 수 있습니다.
- **모델 전용 한도가 없는 경우:** 계정에 그 모델 전용 주간 한도가 없으면 `week-opus`, `week-sonnet`, `week-fable`은 `--`로 남습니다.
- **구독 요금제가 아닌 경우:** claude.ai 구독으로 로그인하지 않았으면 `5h`와 `week` 계열은 `--`로 남습니다.
- **Git이 2.26보다 오래된 경우:** `diff`가 표시되지 않습니다. diff를 읽기 전에 Git 설정을 먼저 읽는데, 여기에 Git 2.26 이상이 필요합니다.

사용률은 60%부터 노란색, 85%부터 빨간색입니다. 값은 요청 전후와 10초마다 갱신되고, 모델별 주간 사용률은 5분에 한 번 이하로 조회합니다.

## 화면 읽는 법

![모델, effort, Git, 컨텍스트, 사용 한도, 토큰 내역이 배경색과 함께 세 줄로 나오고 왼쪽에 스캐너를 단 자동차, 맨 아랫줄에 세션 상태와 초당 토큰 수, 총 토큰, 비용이 표시된 상태 줄](images/color-snapshot.png)

| 표시 | 의미 |
| --- | --- |
| 자동차, 스캐너 | 최근 5초 동안 쓴 토큰이 많을수록 빠르게 움직입니다. 작업이 끝나면 느려지다가 꺼집니다. |
| 모닥불, 촛불 | 최근 5초 동안 쓴 토큰이 많을수록 불길이 높고 빨라집니다. 작업이 끝나면 사그라듭니다. |
| `working` | 지금 세션의 상태([문구](#불빛-색)). 고르지 않아도 항상 `tok/s` 앞에 표시됩니다. |
| `1.2k tok/s` | 최근 5초의 초당 평균 토큰 수. 쉬고 있을 때는 `0 tok/s`입니다. |
| `total 2.73M tok` | 이번 세션에서 쓴 총 토큰 수 |
| `~$3.41` | 이번 세션의 비용 추정치. `/cost`와 같은 값입니다. |

`NO_COLOR` 환경 변수로 색을 끈 터미널에서는 스캐너의 밝기를 문자 농담(`·░▒▓█`)으로 표시하고, 나머지 형상은 ASCII 아트로 그립니다. 자동차의 불빛도 농담으로 표시합니다.

![색 없이 문자 선으로 그린 자동차와 농담으로 표시한 불빛이 나오는 상태 줄](images/no-color-snapshot.png)

![색 없이 그린 자동차, 스캐너, 모닥불, 촛불, 파도, 로켓, 펭귄, 고양이, 강아지, 부엉이, 커피잔, 어항, 기차가 작업 중에 움직이다가 작업이 끝나면 멈추는 애니메이션](images/no-color-lights.gif)

### 스캐너 속도와 불의 세기

| 최근 5초 평균 | 스캐너 속도 | 모닥불, 촛불 세기 |
| --- | --- | --- |
| 0 tok/s (도구 실행 등 작업 중) | 초당 4칸 | 75% |
| 60 tok/s | 초당 약 23칸 | 약 87% |
| 700 tok/s | 초당 약 35칸 | 약 94% |
| 5,000 tok/s 이상 | 초당 44칸 (최고 속도) | 100% |

### 불빛 색

스캐너, 모닥불, 촛불은 Claude가 무엇을 하고 있는지에 따라 색이 바뀝니다. 여러 조건이 겹치면 표에서 위에 있는 색이 우선합니다.

| 색 | 언제 |
| --- | --- |
| 호박색, 깜박임 | 사용자의 응답을 기다릴 때: 권한 승인, 질문, 대화상자. 1분 동안 깜박이고 그 뒤에는 켜진 채로 있습니다. |
| 보라색 | 컨텍스트가 자동 압축(auto-compact)이 실행되는 지점에 도달했을 때. 자동 압축이 꺼져 있으면 창의 85%에 도달했을 때. |
| 청록색 | 도구가 실행 중일 때. |
| 초록색 | 턴이 방금 끝났을 때 (2.5초 동안). |
| 분홍색 | 5시간 한도를 90% 이상 썼거나, 지금까지의 평균 속도라면 30분 안에 바닥날 때. |
| 원래 색 | 그 밖의 경우. |

아무것도 실행되지 않을 때도 스캐너는 색을 보여 주려고 켜진 채로 있고, 모닥불의 잉걸불과 촛불의 심지도 그 색으로 빛납니다. `NO_COLOR`가 설정된 터미널에서는 색 대신 스캐너가 멈춰서 켜진 모습으로 알려 줍니다.

`tok/s` 앞의 세션 상태는 같은 상태를 글로 보여 줍니다. 위에서부터 `waiting`, `ctx full`, `tool`, `done`, `5h low`이고, 그 밖에는 작업 중이면 `working`, 쉬고 있으면 `idle`입니다. 색이 바뀌지 않는 전광판이나 `NO_COLOR` 터미널에서도 상태를 알 수 있습니다. 짧은 도구가 이어질 때 깜박이지 않도록 `tool`과 그 색은 도구가 끝난 뒤에도 1초 동안 남습니다.

컨텍스트가 꽉 찼거나 창의 90%를 넘었을 때, 또는 5시간 한도가 얼마 남지 않았을 때는 그림도 바뀝니다. 자동차는 비상등을 깜박이고, 촛불은 짧아지고, 로켓은 연료등이 켜지며 불꽃이 약해집니다. 커피는 바닥을 보이고, 어항은 물이 줄고, 기차 옆에는 빨간 신호등이 깜박입니다. 쉬는 동안에는 깜박이지 않고 켜져 있습니다. 다른 불빛은 색과 문구로만 알립니다.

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

`$zcar`만 보내면 설정 화면이 새 창으로 열리고(Windows), `$zcar owl`처럼 바꿀 내용을 바로 적을 수도 있습니다.

| 입력 | 동작 |
| --- | --- |
| `$zcar` | 설정 화면을 새 창으로 열기 |
| `$zcar owl`, `$zcar kitt` … | 형상 선택 |
| `$zcar sign 첫 줄 / 둘째 줄` | 전광판에 직접 쓴 문구 표시(한두 줄) |
| `$zcar model effort branch / context 5h week` | 항목 선택 |
| `$zcar color amber blue`, `$zcar color off` | 항목 배경색 두 가지 선택, 끄기 |
| `$zcar off` | 항목 모두 끄기 |
| `$zcar default` | 항목만 추천 구성으로 되돌리기 |

`/`로 줄을 나누며, 바꾼 내용은 1초쯤 뒤에 반영됩니다.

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
- 불빛: `scanner`(기본값), `kitt` / `car`(자동차), `fire`(모닥불), `candle`(촛불), `wave`(파도), `rocket`(로켓), `penguin`(펭귄), `cat`(고양이), `puppy`(강아지), `owl`(부엉이), `coffee`(커피잔), `fish`(어항), `train`(기차), `sign`(전광판)
- `$zcar sign 첫 줄 / 둘째 줄`: 전광판에 직접 쓴 문구를 한두 줄로 보여 줍니다. 한 줄은 최대 30칸(한글은 15자)입니다.
- Codex가 값을 보내지 않은 항목은 `0`이나 `--`로 표시됩니다.

| 자동차 `$zcar car` 또는 `$zcar kitt` |
| :---: |
| ![Codex CLI에서 스캐너를 단 자동차가 나오는 세 줄짜리 상태 줄](images/codex-car.png) |

Codex가 상태 줄을 1초에 한 번만 다시 그려서, 스캐너의 불빛은 토큰을 쓰는 동안 일정한 속도로 끊어지듯 움직이고 모닥불과 촛불은 1초마다 모양이 바뀝니다. 상태 줄은 세 줄까지만 보이므로 세 번째와 네 번째 줄의 항목은 비용 뒤에 이어집니다. 자세한 내용과 삭제 방법은 [codex/README.md](codex/README.md)에 있습니다.

### 업데이트

셸에서 실행한 뒤 Codex를 종료하고 다시 실행합니다. 설정은 그대로 남습니다.

```
codex plugin marketplace upgrade zcar-statusline
codex plugin add zcar-statusline@zcar-statusline
```

## Antigravity CLI에서 쓰기 (실험)

Antigravity CLI(`agy`)의 상태 줄에도 같은 형상과 항목을 네 줄로 보여 줄 수 있습니다. 아직 실험 단계입니다.

Antigravity CLI 1.6.2 이상(1.6.4에서 확인), Node.js 22.18 이상, Git이 필요합니다.

셸에서 플러그인을 설치합니다.

```
agy plugin install https://github.com/stepanowon/zcar-statusline
```

그다음 `agy`를 새로 시작하고 상태 줄을 켭니다. 플러그인은 상태 줄을 스스로 등록할 수 없어 한 번 필요합니다.

```
/zcar-statusline:agy:zcar on
```

**명령을 실행한 뒤에는 `agy`를 종료하고 다시 실행해야** 상태 줄이 나옵니다.

`/zcar-statusline:agy:zcar on`은 `~/.gemini/antigravity-cli/settings.json`에 상태 줄을 등록합니다. 다른 상태 줄을 쓰고 있으면 바꾸지 않고 먼저 알립니다.

`/zcar`로 형상, 항목, 색을 바꿉니다. `agy`는 상태가 바뀔 때만 상태 줄을 갱신하므로 형상은 계속 움직이지 않고 그때마다 자세를 바꿉니다. 자세한 내용과 삭제 방법은 [agy/README.md](agy/README.md)에 있습니다.

### 업데이트

셸에서 실행한 뒤 `agy`를 종료하고 다시 실행합니다. 설정은 그대로 남습니다.

```
agy plugin install https://github.com/stepanowon/zcar-statusline
```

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
- **폴더에 들어 있는 Git 설정의 명령은 실행되지 않습니다.** `branch`와 `diff`는 몇 초마다 작업 폴더에서 `git`을 실행합니다. 압축 파일을 푼 폴더처럼 `.git`째로 받은 폴더는 설정에 `git diff`가 실행할 명령(`core.fsmonitor`, 필터의 `clean`·`process`)을 넣어 둘 수 있는데, zcar는 이를 끄고 실행합니다. Git LFS처럼 본인의 Git 설정에 있는 필터는 그대로 동작합니다. 폴더가 지정한 필터가 걸린 파일의 변경은 필터 없이 세고, 서브모듈 안의 변경은 세지 않습니다. 0.8.4(Codex는 0.2.4)에서 고쳐졌습니다. 0.11.1(Codex는 0.3.1)부터는 `git diff`가 폴더에 지정된 원격 저장소에서 빠진 객체를 받아 오지 않으므로 `core.sshCommand`도 실행되지 않고, Codex용은 Windows에서 폴더에 든 `git.exe`가 Git 대신 실행되지도 않습니다. 이전 버전을 쓰고 있다면 업데이트하세요.

## 라이선스

[MIT](LICENSE)
