import logo from '../../assets/images/logo.svg';
import styled from "styled-components";
import { Link, useNavigate } from 'react-router-dom';
import { useState } from 'react';
import { createProject } from "../../api/projects";

export default function NewChat() {
    const [idea, setIdea] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    const navigate = useNavigate();

    // 예시 아이디어 선택
    const handleSuggestionClick = (suggestion) => {
        setIdea(suggestion);
    };

    // 기획 시작
    const handleStart = async () => {
        if (!idea.trim() || isLoading) return;

        try {
            setIsLoading(true);

            // 프로젝트 생성 API 호출
            const project = await createProject(idea.trim());

            // 생성된 프로젝트 ID로 채팅 페이지 이동
            navigate(`/projects/${project.id}`, {
                state: {
                    initialIdea: project.initialIdea,
                },
            });

        } catch (error) {
            console.error("프로젝트 생성 오류:", error);
            alert("프로젝트 생성에 실패했습니다. 다시 시도해 주세요.");
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <OuterContainer>
            <ContentContainer>
                <LogoImage src={logo} alt="로고" />

                <Title>어떤 아이디어를 기획해 볼까요?</Title>

                <Subtitle>
                    한 줄이면 충분합니다. AI가 질문하며 기획을 함께 구체화합니다.
                </Subtitle>

                <InputContainer>
                    <IdeaInput
                        value={idea}
                        onChange={(e) => setIdea(e.target.value)}
                        placeholder="예: 학교 인증을 거친 학생끼리만 중고 물품을 거래하는 서비스"
                        maxLength={2000}
                    />

                    <InputFooter>
                        <CharacterLimit>
                            {idea.length} / 2,000자
                        </CharacterLimit>

                        <StartButton
                            disabled={!idea.trim() || isLoading}
                            onClick={handleStart}
                        >
                            {isLoading ? "프로젝트 생성 중..." : "기획 시작"}
                        </StartButton>
                    </InputFooter>
                </InputContainer>

                <SuggestionContainer>
                    <SuggestionButton
                        onClick={() => handleSuggestionClick("캠퍼스 중고거래 플랫폼")}
                    >
                        캠퍼스 중고거래 플랫폼
                    </SuggestionButton>

                    <SuggestionButton
                        onClick={() => handleSuggestionClick("해커톤 팀 매칭 서비스")}
                    >
                        해커톤 팀 매칭 서비스
                    </SuggestionButton>

                    <SuggestionButton
                        onClick={() => handleSuggestionClick("스터디 출석 관리 앱")}
                    >
                        스터디 출석 관리 앱
                    </SuggestionButton>
                </SuggestionContainer>

                <ProjectLink to="/projects">
                    이전 프로젝트 이어하기 ›
                </ProjectLink>
            </ContentContainer>
        </OuterContainer>
    );
}

// 가장 바깥쪽 영역
const OuterContainer = styled.div`
    display: flex;
    width: 100%;
    min-height: calc(100vh - 56px);
    padding-bottom: 80px;
    flex-direction: column;
    justify-content: center;
    align-items: center;
    box-sizing: border-box;
`;

// 내부 콘텐츠
const ContentContainer = styled.div`
    display: flex;
    width: 710px;
    max-width: calc(100% - 40px);
    flex-direction: column;
    align-items: center;
    gap: 26px;
    
`;

// 로고
const LogoImage = styled.img`
    display: flex;
    width: 49px;
    height: 49px;
    justify-content: center;
    align-items: center;
    object-fit: contain;
`;

// 메인 제목
const Title = styled.p`
    margin: 0;
    color: #111827;
    text-align: center;
    font-family: "Noto Sans KR", sans-serif;
    font-size: 30px;
    font-style: normal;
    font-weight: 700;
    line-height: 150%;
`;

// 부제목
const Subtitle = styled.p`
    margin: 0;
    color: #6B7280;
    text-align: center;
    font-family: "Noto Sans KR", sans-serif;
    font-size: 15px;
    font-style: normal;
    font-weight: 400;
    line-height: 150%;
`;

// 아이디어 입력 영역
const InputContainer = styled.div`
    display: flex;
    padding: 17px 17px 13px 19px;
    flex-direction: column;
    align-items: flex-start;
    gap: 11px;
    align-self: stretch;
    border-radius: 15px;
    border: 1px solid #D1D5DB;
    background: #FFF;
    box-shadow:
        0 1px 3px 0 rgba(15, 23, 41, 0.04),
        0 4px 15px 0 rgba(15, 23, 41, 0.08);
    box-sizing: border-box;
`;

// 입력창
const IdeaInput = styled.input`
    display: flex;
    width: 100%;
    padding: 0;
    border: none;
    outline: none;
    background: transparent;
    align-self: stretch;
    color: #111827;
    font-family: "Noto Sans KR", sans-serif;
    font-size: 15px;
    font-style: normal;
    font-weight: 400;
    line-height: 150%;
    box-sizing: border-box;

    &::placeholder {
        color: #9CA3AF;
        opacity: 1;
    }
`;

// 글자 수 및 시작 버튼 영역
const InputFooter = styled.div`
    display: flex;
    width: 100%;
    align-items: center;
    gap: 8px;
    align-self: stretch;
`;

// 글자 수 표시
const CharacterLimit = styled.p`
    margin: 0;
    color: #9CA3AF;
    font-family: "Noto Sans KR", sans-serif;
    font-size: 11px;
    font-style: normal;
    font-weight: 400;
    line-height: 150%;
`;


// 기획 시작 버튼
const StartButton = styled.button`
    display: flex;
    margin-left: auto;
    padding: 8px 15px;
    justify-content: center;
    align-items: center;
    border: none;
    border-radius: 7px;
    background: #4F46E5;
    color: #FFF;
    font-family: "Noto Sans KR", sans-serif;
    font-size: 11px;
    font-weight: 500;
    line-height: 150%;
    cursor: pointer;

    &:hover:not(:disabled) {
        background: #4338CA;
    }

    &:active:not(:disabled) {
        background: #3730A3;
    }

    &:disabled {
        background: #D1D5DB;
        color: #9CA3AF;
        cursor: not-allowed;
    }
`;

// 추천 아이디어 버튼 영역
const SuggestionContainer = styled.div`
    display: flex;
    justify-content: center;
    align-items: flex-start;
    align-content: flex-start;
    gap: 8px;
    align-self: stretch;
    flex-wrap: wrap;
`;

// 추천 아이디어 버튼
// 추천 아이디어 버튼
const SuggestionButton = styled.button`
    display: flex;
    padding: 6px 13px;
    align-items: flex-start;
    border-radius: 749px;
    border: 1px solid #E5E7EB;
    background: #FFF;
    color: #374151;
    font-family: "Noto Sans KR", sans-serif;
    font-size: 12px;
    font-style: normal;
    font-weight: 400;
    line-height: 150%;
    cursor: pointer;
    transition: all 0.2s ease;

    &:hover {
        background: #EEF2FF;
        border-color: #C7D2FE;
        color: #4F46E5;
    }

    &:active {
        background: #E0E7FF;
    }
`;
// 이전 프로젝트 링크
const ProjectLink = styled(Link)`
    color: #4F46E5;
    font-family: "Noto Sans KR", sans-serif;
    font-size: 13px;
    font-style: normal;
    font-weight: 500;
    line-height: 150%;
    text-decoration: none;
    cursor: pointer;

    &:hover {
        text-decoration: underline;
    }
`;