import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Bell, LogOut, Plus, Zap, LayoutDashboard, Compass, UserRound } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
export default function Layout({ children }) {
  const { user, logout } = useAuth(); const navigate = useNavigate();
  return <div className="app-shell">
    <header className="topbar"><Link className="brand" to="/"><span className="brand-mark"><Zap fill="currentColor" size={22}/></span><span>Peer<span>Nova</span><small>SKILLBRIDGE</small></span></Link>
      <nav className="main-nav"><NavLink to="/skills"><Compass size={16}/> Explore skills</NavLink>{user && <NavLink to="/dashboard"><LayoutDashboard size={16}/> Dashboard</NavLink>}</nav>
      <div className="top-actions">{user ? <><Link className="btn btn-soft btn-sm offer-link" to="/add-skill"><Plus size={16}/> Offer a skill</Link><Link className="icon-button" to="/notifications" aria-label="Notifications"><Bell size={18}/></Link><Link className="user-pill" to="/profile"><span className="avatar avatar-sm">{user.name.split(' ').map(x=>x[0]).slice(0,2).join('').toUpperCase()}</span><span className="user-name">{user.name.split(' ')[0]}</span></Link><button className="icon-button" onClick={()=>{logout();navigate('/');}} aria-label="Log out"><LogOut size={17}/></button></> : <><Link className="nav-login" to="/login">Log in</Link><Link className="btn btn-primary btn-sm" to="/register">Join SkillBridge <span>↗</span></Link></>}</div>
    </header>
    <main className="main-content">{children}</main>
    <footer className="footer"><Link className="footer-brand" to="/"><span className="brand-mark small"><Zap fill="currentColor" size={16}/></span><span>PeerNova SkillBridge</span></Link><span>Learn together. Share skills. Grow together.</span><span>Made for campus communities</span></footer>
  </div>;
}
