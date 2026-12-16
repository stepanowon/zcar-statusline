# zcar-meter

**A KITT-style red scanner for the Claude Code status line. The more tokens you use, the faster it sweeps.**

드라마 *전격 Z작전*에 나오는 키트의 붉은 눈을 Claude Code statusline에 띄우는 플러그인입니다.
토큰을 많이 쓸수록 불빛이 빠르게 좌우로 움직이고, 세션의 총 토큰과 비용도 함께 보여줍니다.

![붉은 스캐너와 초당 토큰 수, 총 토큰, 비용이 표시된 상태 줄](images/color-snapshot.png)

## 설치

Claude Code 터미널 세션에서 입력합니다.

```
/plugin install zcar-meter --marketplace stepanowon/zcar-meter
```

`Add marketplace?`라고 물으면 `y`를 누르고, 설치 범위(scope)를 선택합니다.

셸에서 바로 설치할 수도 있습니다.

```
claude plugin install zcar-meter --marketplace stepanowon/zcar-meter
```

설치 후 따로 설정할 것은 없습니다. 기존 `statusLine` 설정(`ccstatusline` 등)도 그대로 유지되며, 스캐너는 그 아래 줄에 표시됩니다.

### 요구 사항

- Claude Code 2.1.348 이상 권장 (이 버전에서 개발하고 테스트했습니다)
- 터미널에서 실행하는 Claude Code (데스크톱 앱과 VS Code 확장 화면에는 표시되지 않습니다)
- 트루컬러를 지원하는 터미널 권장

## 화면 읽는 법

| 표시 | 의미 |
| --- | --- |
| 스캐너 | 최근 5초 동안 쓴 토큰이 많을수록 빠르게 움직입니다. 작업이 끝나면 느려지다가 꺼집니다. |
| `1.2k tok/s` | 최근 5초의 초당 평균 토큰 수. 쉬고 있을 때는 `idle`로 표시됩니다. |
| `total 2.73M tok` | 이번 세션에서 쓴 총 토큰 수 |
| `~$3.41` | 이번 세션의 비용 추정치. `/cost`와 같은 값입니다. |

`NO_COLOR` 환경 변수로 색을 끈 터미널에서는 밝기를 문자 농담으로 표시합니다.

![색 없이 문자 농담으로 그린 스캐너. 위는 작업 중, 아래는 idle 상태](images/no-color-snapshot.png)

### 스캐너 속도

| 최근 5초 평균 | 속도 |
| --- | --- |
| 0 tok/s (도구 실행 등 작업 중) | 초당 4칸 |
| 60 tok/s | 초당 약 23칸 |
| 700 tok/s | 초당 약 35칸 |
| 5,000 tok/s 이상 | 초당 44칸 (최고 속도) |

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

## 알아둘 점

- **비용은 추정치이며 실제 청구 금액이 아닙니다.** 구독 요금제 안에서 쓴 만큼은 이 금액으로 청구되지 않습니다.
- 입력 토큰은 응답이 끝날 때 한꺼번에 집계되므로, 그 순간 속도가 확 올라갈 수 있습니다.
- 대화 압축처럼 엔진이 따로 보내는 요청은 `total`에 포함되지 않습니다.
- statusline에 줄을 추가할 공간이 없으면 스캐너가 기존 내용의 왼쪽에 붙거나 표시되지 않습니다.

## 개인정보

이 플러그인은 네트워크 요청을 보내지 않고 파일도 쓰지 않습니다.
설치 전이나 이전 실행에서 쓴 토큰을 합산하려고 현재 세션과 서브에이전트의 기록 파일을 이 컴퓨터에서 읽으며, 그중 토큰 사용량만 사용합니다.

## 조정하기

`hooks/scanner.ts` 위쪽의 상수를 바꿉니다.

| 상수 | 기본값 | 의미 |
| --- | --- | --- |
| `WINDOW_MS` | `5000` | 속도를 정하는 집계 시간 (밀리초) |
| `TRACK_CELLS` | `24` | 스캐너 폭 (칸) |
| `MIN_SPEED` / `MAX_SPEED` | `4` / `44` | 최저 / 최고 속도 (초당 칸) |
| `MAX_RATE` | `5000` | 최고 속도에 도달하는 `tok/s` |

색은 같은 파일의 `LAMP`(램프)와 `HOUSING`(램프 뒤로 번지는 빛)에서 바꿀 수 있습니다.

## 개발

```
claude --plugin-dir .       # 설치하지 않고 이 폴더에서 실행
claude plugin test .        # 테스트
claude plugin validate .    # 매니페스트와 모듈 검증
```

| 파일 | 역할 |
| --- | --- |
| `hooks/register.tsx` | 이벤트 연결, 토큰 집계, 화면 그리기 |
| `hooks/scanner.ts` | 스캐너의 속도, 잔광, 색 계산 |
| `hooks/usage.ts` | 사용량 합산과 숫자 표기 |
| `tests/` | 테스트 |

## 제거

```
/plugin uninstall zcar-meter
```

## 라이선스

[MIT](LICENSE)

---

개인이 만든 비공식 팬 프로젝트이며, *전격 Z작전(Knight Rider)*의 권리자나 Anthropic과 관련이 없습니다.
