<p align="center">
  <img src="assets/repo-logo.svg" alt="ai-society-lab logo" width="100%">
</p>

# AI Society Research Lab

> AI 거버넌스·위험, 생성형 AI의 출처·검증, 증거 기반 감사·평가, 지속가능한 온디바이스 AI 시스템을
> 하나의 프레임으로 연구하는 **비영리 독립 연구 이니셔티브** 웹사이트입니다.

**Live:** https://leemgs.github.io/ai-society-lab/

> ⚙ 이 저장소는 **GitHub Pages**를 통해 정적 웹사이트로 호스팅됩니다. (Branch: `main`, Folder: `/root`)

---

## 👤 창립자 (Founder)

**Geunsik Lim (임근식), Ph.D.** — Founder & Director, Systems & On-Device AI Researcher

성균관대학교 정보통신대학원(DC-Lab)에서 박사학위를 받고, 삼성전자에서 임베디드 플랫폼·운영체제·온디바이스 AI
시스템을 연구해 온 시스템 소프트웨어 연구자입니다. 신경망을 스트림 파이프라인의 필터로 처리하는 온디바이스 AI
프레임워크 **NNStreamer**의 핵심 연구자로 **Samsung Best Paper Award (2021, Gold)** 를 수상했으며,
IEEE CE Chester Sall Award(2016)를 비롯해 Linux, GCC, Glibc, Android, Tizen, GStreamer 등 오픈소스 생태계에
기여해 왔습니다.

최근에는 MIT AI Risk Initiative 델파이 조사(arXiv:2606.04490)의 국제 전문가 평가위원·공저자,
NIA 인공지능정책실·KEA 국가인적자원개발컨소시엄 자문, University of Oxford 글로벌 AI 거버넌스 전문가 설문 참여,
IEEE CTSoc MDA-TC 위원·ICCE 2027 TPC 활동을 병행하고 있습니다.

- GitHub: https://github.com/leemgs
- LinkedIn: https://www.linkedin.com/in/leemgs/
- Hugging Face: https://huggingface.co/leemgs
- Homepage: https://leemgs.github.io/

---

## 🔍 사이트 구성

멀티 페이지 정적 사이트이며, 공통 스타일과 스크립트를 `assets/`에서 관리합니다.
2026년 12월 **도시·건축 에디토리얼(Urban Editorial)** UI로 개편했고, 2027년 1월에 **한눈에 보기(At a Glance)** 중심으로
콘텐츠와 스캔 가능성을 보강했습니다(최종 갱신 2027-01-01).

| 페이지 | 파일 | 내용 |
| --- | --- | --- |
| 홈 | `index.html` | 다크 히어로 + 지표 스트립, 미션, 한눈에 보기 카드, 4개 연구 축, 지표, 최근 업데이트 타임라인, 최근 연구 6선, 자문·학술 활동, 창립자, CTA |
| 소개 | `about.html` | 미션·연구 철학·운영 원칙, 창립자 상세, 정책 자문·국제 연구·학술 활동 전체 이력 |
| 비전 | `vision.html` | 2035 비전, 다섯 기둥, 3단계 연구 로드맵 |
| 연구 & 출판 | `research.html` | 4개 연구 축 상세 + 출판·원고 아카이브(27건, 검색·필터·정렬·요약 칩·저장·CSV) |
| 프로젝트 | `projects.html` | Trust/Provenance/Audit, Policy, Systems 3개 그룹의 공개 저장소·벤치마크 20개 |
| 연락처 | `contact.html` | 연결 채널, 협업 주제, 위치 |
| 404 | `404.html` | 하위 경로에서도 리소스가 깨지지 않는 절대 경로 기반 오류 페이지 |

### 주요 특징

- **도시·건축 에디토리얼 디자인 시스템** — 쿨 콘크리트(`#F4F6F8`)·딥 잉크(`#0B1220`)·화이트 서피스, 1px 헤어라인,
  건축 그리드/라인 모티프, 시그널 블루(`#1D4ED8`) 포인트, 절제된 그림자와 각진 모서리
- **타이포그래피** — 한글 `Pretendard Variable`, 디스플레이 `Space Grotesk`, 라벨 `IBM Plex Mono` (CDN 실패 시 시스템 폰트 대체)
- **한눈에 보기(2027.01)** — 히어로 지표 스트립(27 아카이브 · 12 심사 중 · 12 발행 · 04 축),
  홈 "한눈에 보기" 바로가기 카드 4개, 최근 업데이트 타임라인 9건
- **스크롤 진행 막대 · 스크롤 스파이** — 읽는 위치를 상단 2px 진행 막대로 표시하고,
  `research.html`·`projects.html`의 스티키 `pipe-nav` 칩이 현재 섹션을 강조합니다
- **싱글라인 스티키 내비게이션** — 데스크톱에서 `white-space: nowrap` 단일 행, 860px 이하에서는 드로어 메뉴
- **반응형·무오버플로** — 데스크톱·태블릿·모바일에서 가로 스크롤 0, `word-break: keep-all`
- **벡터 아이덴티티** — 건축 스카이라인 모티프의 `logo-mark.svg`·`logo.svg`·`favicon.svg`, `illustrations/urban-grid.svg`
- **연구 & 출판 아카이브 도구** — 키워드 검색(`/` 단축키), 상태 요약 칩(클릭 필터), 유형/상태 필터 칩(건수 표시),
  정렬(최신·제목·유형), 저장(★, `localStorage`), 현재 결과 **CSV 내보내기**, 빈 결과 안내와 필터 초기화
- **접근성** — 건너뛰기 링크, `aria-current`, `aria-expanded`, 포커스 스타일, 숨겨진 맨 위로 버튼의 키보드 포커스 방지, `prefers-reduced-motion` 존중
- **SEO/공유** — Open Graph·Twitter 메타, `ResearchOrganization` JSON-LD, 절대 경로 기반 `404.html`, `sitemap.xml`(lastmod), `robots.txt`
- **캐시 무효화** — 모든 CSS/JS 링크에 `?v=20270101-1` 버전 쿼리

---

## 📁 폴더/파일 구조

```bash
.
├── index.html          # 홈
├── about.html          # 소개
├── vision.html         # 비전 & 로드맵
├── research.html       # 연구 & 출판 (아카이브 도구 포함)
├── projects.html       # 프로젝트
├── contact.html        # 연락처
├── 404.html            # 사용자 정의 오류 페이지
├── robots.txt          # 크롤러 안내
├── sitemap.xml         # 사이트맵
├── assets
│   ├── style.css       # 도시적 디자인 시스템 + 확장 컴포넌트 + 아카이브 도구 UI
│   ├── main.js         # 공통 스크립트(내비/리빌/진행 막대/스파이/연도/출판물 검색·필터·CSV)
│   ├── logo.svg        # 워드마크 로고(푸터)
│   ├── logo-mark.svg   # 심볼 로고(헤더)
│   ├── favicon.svg     # 파비콘
│   ├── founder.jpg     # 창립자 프로필 사진
│   └── illustrations
│       └── urban-grid.svg  # 히어로 도시 데이터 섹션 인포그래픽
└── README.md
```

---

## 🚀 로컬에서 확인하기

간단히 브라우저로 `index.html`을 열어도 되지만, 로컬 서버 사용을 권장합니다.

```bash
python -m http.server 8000
# 브라우저에서 http://localhost:8000 접속
```

> `404.html`은 `/ai-society-lab/...` 절대 경로를 사용하므로 로컬 서버 루트에서는 스타일이 적용되지 않을 수 있습니다
> (GitHub Pages 게시 주소에서 정상 동작).

빌드 단계나 자동화된 테스트는 없습니다. 변경 후에는 다음 정도를 확인하면 됩니다.

```bash
node --check assets/main.js                                         # 스크립트 문법 확인
python3 -c "import xml.dom.minidom as m; m.parse('sitemap.xml')"   # 사이트맵 XML 확인
```

CSS/JS를 수정하면 각 HTML의 `?v=` 버전 쿼리를 함께 올리고, 페이지를 추가·수정하면 `sitemap.xml`의 `lastmod`를 갱신하세요.

---

## 🌐 GitHub Pages 배포

1. 저장소 → **Settings** → **Pages**
2. **Source**: `Deploy from a branch`
3. **Branch**: `main`, 폴더는 `/ (root)`
4. 저장 후 잠시 기다리면 사이트가 게시됩니다: `https://leemgs.github.io/ai-society-lab/`

---

## 📜 라이선스

본 저장소의 웹 코드/템플릿은 연구 및 비영리 목적에 한해 자유롭게 수정·사용할 수 있습니다.
2차 배포 시 출처 표기를 권장합니다. 사이트에 게시된 모든 견해는 연구자 개인의 관점이며,
별도 명시가 없는 한 어떤 기관·기업의 공식 입장이 아닙니다.
