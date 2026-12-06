import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import Home from './pages/Home';
import Skills from './pages/Skills';
import { Login, Register } from './pages/Auth';
import { AddSkill, EditSkill } from './pages/SkillForm';
import Dashboard from './pages/Dashboard';
import Profile from './pages/Profile';
import Notifications from './pages/Notifications';
import Instructor from './pages/Instructor';
import Admin from './pages/Admin';
import './styles.css';
function Private({children,admin=false}){return <ProtectedRoute admin={admin}>{children}</ProtectedRoute>;}
export default function App(){return <BrowserRouter><AuthProvider><Routes>
  <Route path="/" element={<Home/>}/><Route path="/skills" element={<Skills/>}/><Route path="/login" element={<Login/>}/><Route path="/register" element={<Register/>}/>
  <Route path="/dashboard" element={<Private><Dashboard/></Private>}/><Route path="/profile" element={<Private><Profile/></Private>}/><Route path="/notifications" element={<Private><Notifications/></Private>}/><Route path="/add-skill" element={<Private><AddSkill/></Private>}/><Route path="/skills/edit/:id" element={<Private><EditSkill/></Private>}/><Route path="/instructor/:id" element={<Instructor/>}/><Route path="/admin" element={<Private admin><Admin/></Private>}/><Route path="*" element={<Navigate to="/" replace/>}/>
</Routes></AuthProvider></BrowserRouter>}
