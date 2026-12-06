import './App.css';
import { Routes, Route } from 'react-router-dom';

import Header from './components/Header/Header';
import NewChat from './pages/NewChat/NewChat';
import MyProjects from './pages/MyProjects/MyProjects';
import Chat from './pages/Chat/Chat';
import FinalPlan from './pages/FinalPlan/FinalPlan';

function App() {
  return (
    <>
      <Header />

      <Routes>
        <Route path="/" element={<NewChat />} />
        <Route path="/projects" element={<MyProjects />} />
        <Route path="/projects/:id" element={<Chat />} />
        <Route path="/projects/finalplan/:id" element={<FinalPlan />} />
      </Routes>
    </>
  );
}

export default App;