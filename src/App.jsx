import Header from './components/Header/Header';
import MyProjects from './pages/MyProjects/MyProjects';
import NewChat from './pages/NewChat/NewChat'
import { Routes, Route } from 'react-router-dom';
import './App.css';

function App() {
  return (
    <>
      <Header />

      <Routes>
        <Route path="/" element={<NewChat />} />
        <Route path="/projects" element={<MyProjects />} />
      </Routes>
    </>
  );
}

export default App;     