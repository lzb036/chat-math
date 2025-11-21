import React, { useEffect } from 'react';
import { BrowserRouter as Router, Route, Routes, useNavigate } from 'react-router-dom';
import Home from './home';
import Login from './login';
import ErrorNote from './errorNote';
import Primary from './primary'
import Junoor from './junior'
import Senior from './senior'
import NotFound from './notFound'


function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<RootRedirect />} />
        <Route path="/home" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path='/note/*' element={<NoteRoutes />} />
         {/* 新增通配符路由捕获所有未匹配路径 */}
        <Route path="*" element={<NotFound />} />
      </Routes>
    </Router>
  );
}

function NoteRoutes() {
  return (
    <Routes>
      <Route path="/" element={<ErrorNote />} />
      <Route path="primary" element={<Primary />} />
      <Route path="junior" element={<Junoor />} />
      <Route path="senior" element={<Senior />} />
    </Routes>
  );
}

function RootRedirect() {
  const navigate = useNavigate();

  useEffect(() => {
    const token = localStorage.getItem('token'); // 假设 token 存储在 localStorage 中
    if (token) {
      navigate('/home');
    } else {
      navigate('/login');
    }
  }, [navigate]);

  return null; // 渲染空内容，因为我们只是进行重定向
}

export default App;
