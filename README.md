# IDEON

> **기획을 대신하는 AI가 아닌, 더 나은 기획을 이끌어내는 AI**

IDEON은 초기 아이디어를 구체적인 서비스 기획으로 발전시킬 수 있도록 돕는 AI 기반 기획 고도화 챗봇입니다.

사용자가 아이디어를 입력하면 AI가 단계별 질문과 제안을 제공하고, 기획의 부족한 부분이나 모순을 검토하여 아이디어를 구체화할 수 있도록 지원합니다.


 서비스 주소: https://ideonaichat.netlify.app/
## 1. 주요 기능

- **아이디어 입력**: 한 줄의 아이디어로 새로운 기획 프로젝트 시작
- **AI 기획 진단**: 입력한 아이디어를 분석하고 보완이 필요한 요소 파악
- **맞춤형 질의응답**: 단계별 질문을 통해 기획에 필요한 정보 구체화
- **AI 제안 및 검토**: 기획 내용에 대한 AI 제안을 확인하고 수정·검토
- **실시간 기획서**: 기획 진행 상황과 항목별 작성 상태 확인
- **기획 항목 관리**: 작성한 내용 저장 및 확정
- **최종 기획서 생성**: 작성된 기획 내용을 구조화된 기획서로 확인

## 2. 기술 스택

| 구분 | 기술 |
|---|---|
| Framework | React |
| Build Tool | Vite |
| Language | JavaScript |
| Styling | styled-components |
| Routing | React Router |
| API Communication | Fetch API |

## 3. 프로젝트 실행 방법

### 1) 저장소 클론

```bash
git clone https://github.com/sku-NLP-project/frontend.git
cd frontend
```

### 2) 패키지 설치

```bash
npm install
```

### 3) 환경 변수 설정

프로젝트 루트 디렉터리에 `.env` 파일을 생성하고 백엔드 API 주소를 설정합니다.

```env
VITE_API_BASE_URL=<BACKEND_API_URL>
```

실제 백엔드 서버 주소를 입력해야 합니다.

### 4) 개발 서버 실행

```bash
npm run dev
```

브라우저에서 아래 주소로 접속합니다.

```text
http://localhost:5173
```

## 4. 프로젝트 구조

```text
frontend/
├── public/
├── src/
│   ├── api/                 # API 요청 및 데이터 매핑
│   ├── assets/              # 이미지 및 정적 리소스
│   │   └── images/
│   ├── components/          # 공통 컴포넌트
│   ├── pages/               # 페이지 컴포넌트
│   │   ├── NewChat/         # 새 프로젝트 생성
│   │   ├── MyProjects/      # 프로젝트 목록
│   │   ├── Chat/             # AI 채팅 및 실시간 기획서
│   │   └── FinalPlan/        # 최종 기획서
│   ├── App.jsx
│   ├── App.css
│   ├── index.css
│   └── main.jsx
├── .env.example
├── .gitignore
├── index.html
├── package.json
└── vite.config.js
```

## 5. 화면 구성

### 새 프로젝트 생성
사용자가 아이디어를 입력하여 새로운 기획을 시작하는 화면입니다.

### 내 프로젝트
생성한 프로젝트 목록과 진행 상태를 확인하고 이전 작업을 이어갈 수 있습니다.

### AI 기획 채팅
AI와 대화하며 기획 내용을 구체화하고, 우측 실시간 기획서 패널에서 항목별 진행 상황을 확인할 수 있습니다.

### 최종 기획서
작성된 기획 내용을 항목별로 정리하여 최종 결과물을 확인할 수 있습니다.

## 6. 배포

프론트엔드는 Netlify를 통해 배포하였습니다.

- Build command: `npm run build`
- Publish directory: `dist`
- 환경 변수: `VITE_API_BASE_URL`

## 7. 개발 목적

IDEON은 아이디어는 있지만 문제 정의, 타깃 사용자 설정, 차별화 전략, 핵심 기능 도출 등 구체적인 기획 과정에서 어려움을 겪는 사용자를 돕기 위해 개발되었습니다.

단순히 결과물을 생성하는 AI가 아니라, 사용자가 스스로 더 나은 기획을 완성할 수 있도록 질문하고 검토하는 것을 목표로 합니다.
