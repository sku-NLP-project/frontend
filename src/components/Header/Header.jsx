
import logo from '../../assets/images/logo.svg';
import styled from "styled-components";
import { Link } from 'react-router-dom';


export default function Header() {
    return (
        <HeaderContainer>
            <LogoLink to="/">
                <LogoSection>
                    <LogoImage src={logo} alt="로고" />

                    <LogoText>
                        <IDE>IDE</IDE>
                        <ON>ON</ON>
                    </LogoText>
                </LogoSection>
            </LogoLink>

            <UserSection>
                <UserName to="/projects">내 프로젝트</UserName>
                <ProfileImage src="/profile.png" alt="프로필" />
            </UserSection>
        </HeaderContainer>
    );
}

const LogoLink = styled(Link)`
    display: flex;
    align-items: center;
    text-decoration: none;
    cursor: pointer;
`;

const HeaderContainer = styled.header`
    display: flex;
    width: 100%;
    height: 56px;
    padding: 0 clamp(14px, 2.5vw, 32px);
    align-items: center;
    justify-content: space-between;
    box-sizing: border-box;

    border-bottom: 1px solid #E5E7EB;
    background: #FFF;
`;

const LogoSection = styled.div`
    display: flex;
    align-items: center;
    gap: 7px;
    flex-shrink: 0;
`;

const LogoImage = styled.img`
    width: 30px;
    height: 30px;
    object-fit: contain;
`;

const LogoText = styled.div`
    display: flex;
    align-items: center;
    gap: 0;
`;

const IDE = styled.span`
    color: #111827;
    font-family: Inter, sans-serif;
    font-size: 18px;
    font-weight: 800;
    line-height: 150%;
    letter-spacing: -0.5px;
`;

const ON = styled.span`
    color: #4F46E5;
    font-family: Inter, sans-serif;
    font-size: 18px;
    font-weight: 800;
    line-height: 150%;
    letter-spacing: -0.5px;
`;

const UserSection = styled.div`
    display: flex;
    align-items: center;
    gap: 10px;
    flex-shrink: 0;
`;

const UserName = styled(Link)`
    margin: 0;
    color: #111827;
    font-family: Inter, sans-serif;
    font-size: 15px;
    font-weight: 500;
    white-space: nowrap;

    text-decoration: none;
    cursor: pointer;
`;

const ProfileImage = styled.img`
    width: 34px;
    height: 34px;
    border-radius: 50%;
    object-fit: cover;
`;