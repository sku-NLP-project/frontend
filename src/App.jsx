import './App.css';
import { Routes, Route } from 'react-router-dom';

import Header from './components/Header/Header';
import NewChat from './pages/NewChat/NewChat';
import MyProjects from './pages/MyProjects/MyProjects';
import Chat from './pages/Chat/Chat';
import FinalPlan from './pages/FinalPlan/FinalPlan';

import { useEffect, useState } from "react";
import { ensureSession } from "./api/session";

export default function App() {
  const [isSessionReady, setIsSessionReady] = useState(false);
  const [sessionError, setSessionError] = useState(false);

  useEffect(() => {
    const initializeSession = async () => {
      try {
        await ensureSession(); // 세션이 없을 때만 발급
        setIsSessionReady(true);
        console.log("세션 초기화 성ㅇ공:");
      } catch (error) {
        console.error("세션 초기화 실패:", error);
        setSessionError(true);
      }
    };

    initializeSession();
  }, []);

  if (sessionError) {
    return <div>서비스 연결에 실패했습니다. 새로고침해 주세요.</div>;
  }

  if (!isSessionReady) {
    return <div>서비스를 준비하고 있습니다...</div>;
  }
  return (
    <>
      <Header />

      <Routes>
        <Route path="/" element={<NewChat />} />
        <Route path="/projects" element={<MyProjects />} />
        <Route path="/projects/:id" element={<Chat />} />
        <Route path="/projects/:id/document" element={<FinalPlan />} />
      </Routes>
    </>
  );
}
