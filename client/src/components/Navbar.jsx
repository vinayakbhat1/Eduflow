import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../AuthContext.jsx';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  return (
    <header className="nav">
      <Link to="/" className="brand">EduFlow</Link>
      <nav>
        {user ? (
          <>
            <span className="who">{user.name} <small>({user.role})</small></span>
            <button className="btn btn-ghost" onClick={() => { logout(); navigate('/login'); }}>Log out</button>
          </>
        ) : (
          <>
            <Link to="/login" className="btn btn-ghost">Log in</Link>
            <Link to="/signup" className="btn">Sign up</Link>
          </>
        )}
      </nav>
    </header>
  );
}
