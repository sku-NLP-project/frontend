import { projectDetail as dev01 } from "./projectdetails/dev01";
import { projectDetail as dev02 } from "./projectdetails/dev02";
import { projectDetail as dev03 } from "./projectdetails/dev03";
import { projectDetail as dev04 } from "./projectdetails/dev04";
import { projectDetail as dev05 } from "./projectdetails/dev05";
import { projectDetail as dev06 } from "./projectdetails/dev06";

// 프로젝트별 상세 데이터
const projectDetails = {
    "1": dev01,
    "2": dev02,
    "3": dev03,
    "4": dev04,
    "5": dev05,
    "6": dev06,
};

// 프로젝트 목록 기본 정보
const projectList = [
    {
        id: 1,
        scenarioId: "dev_01_missing_info",
        title: "대학생 스터디 출석 관리 앱",
        description: "초기 아이디어의 정보 부족 요소를 탐지하는 테스트",
        category: "교육 / 생산성",
        status: "진행 중",
        currentStage: "서비스 개요",
        createdAt: "2026-12-04 09:00:00",
        updatedAt: "2026-12-04 09:00:00",
    },
    {
        id: 2,
        scenarioId: "dev_02_contradiction",
        title: "시니어 식단·복약 관리 앱",
        description: "기획 내용의 모순과 실현 가능성 리스크를 탐지하는 테스트",
        category: "헬스케어",
        status: "진행 중",
        currentStage: "문제 정의",
        createdAt: "2026-12-04 09:10:00",
        updatedAt: "2026-12-04 09:10:00",
    },
    {
        id: 3,
        scenarioId: "dev_03_multi_turn_context",
        title: "캠퍼스 기숙사 중고거래 플랫폼",
        description: "다중 턴 문맥 유지와 제약 조건 변경을 검증하는 테스트",
        category: "커뮤니티 / 중고거래",
        status: "진행 중",
        currentStage: "실현 가능성",
        createdAt: "2026-12-04 09:20:00",
        updatedAt: "2026-12-04 09:20:00",
    },
    {
        id: 4,
        scenarioId: "dev_04_analysis_failed",
        title: "AI 맞춤형 진로 탐색 서비스",
        description: "초기 아이디어 분석 실패 후 재분석 요청을 검증하는 테스트",
        category: "교육 / 진로",
        status: "분석 실패",
        currentStage: "초기 분석",
        createdAt: "2026-12-04 09:30:00",
        updatedAt: "2026-12-04 09:30:00",
    },
    {
        id: 5,
        scenarioId: "dev_05_ai_review",
        title: "대학생 맞춤형 캠퍼스 생활 지원 서비스",
        description: "AI 제안과 Critic 검토 결과의 표시 및 상태 유지를 확인하는 테스트",
        category: "교육 / 생산성",
        status: "진행 중",
        currentStage: "주요 타깃 사용자",
        createdAt: "2026-12-05 10:00:00",
        updatedAt: "2026-12-05 10:00:00",
    },
    {
        id: 6,
        scenarioId: "dev_06_all_confirmed",
        title: "캠퍼스 생활 정보 통합 플랫폼",
        description: "모든 기획 항목 확정 및 최종 기획서 생성을 확인하는 테스트",
        category: "교육 / 생산성",
        status: "완료",
        currentStage: "잠재적 위험 및 고려사항",
        createdAt: "2026-12-05 10:10:00",
        updatedAt: "2026-12-05 10:10:00",
    },
];

// 상세 데이터의 단계 상태를 기준으로 목록 정보 계산
export const projects = projectList.map((project) => {
    const detail = projectDetails[project.id];
    const stages = detail?.stages ?? [];

    const progress = stages.filter(
        (stage) => stage.status === "CONFIRMED"
    ).length;

    const review = stages.filter(
        (stage) => stage.status === "NEEDS_REVIEW"
    ).length;

    return {
        ...project,
        progress,
        review,
    };
});