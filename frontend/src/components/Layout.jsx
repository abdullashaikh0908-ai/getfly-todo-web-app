import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { CheckSquare, LayoutDashboard, ListTodo, UserRound, LogOut, Plus } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
export default function Layout() {
  const { user, logout } = useAuth(); const navigate = useNavigate();
  const signOut = () => { logout(); navigate('/login'); };
  return <div className="app-shell"><aside className="sidebar"><div className="brand"><div className="brand-icon"><CheckSquare size={21}/></div><div><strong>TaskFlow</strong><small>PERSONAL WORKSPACE</small></div></div><div className="side-label">MENU</div><nav className="side-nav"><NavLink end to="/" className={({isActive})=>isActive?'active':''}><LayoutDashboard size={18}/> Overview</NavLink><NavLink to="/tasks"><ListTodo size={18}/> My tasks</NavLink><NavLink to="/profile"><UserRound size={18}/> Profile</NavLink></nav><div className="sidebar-bottom"><div className="mini-user"><div className="avatar">{user?.name?.[0]?.toUpperCase()}</div><div className="mini-user-info"><b>{user?.name}</b><span>{user?.email}</span></div></div><button className="logout-btn" onClick={signOut}><LogOut size={17}/> Sign out</button></div></aside><main className="main-area"><header className="topbar"><div className="mobile-brand"><CheckSquare size={20}/> TaskFlow</div><div className="topbar-right"><span className="today-label">Your personal productivity space</span><div className="avatar small">{user?.name?.[0]?.toUpperCase()}</div></div></header><div className="page-content"><Outlet/></div></main></div>;
}
