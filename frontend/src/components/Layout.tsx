import { Link, Outlet } from "react-router";

import { useAuth } from "../hooks/useAuth";

export function Layout() {
  const { isAuthenticated, user, logout } = useAuth();

  return (
    <>
      <a href="#main" className="skip-link">
        Skip to content
      </a>
      <header className="header">
        <div className="container header-inner">
          <Link to="/" className="brand">
            FastAPI React Starter
          </Link>
          {isAuthenticated && (
            <div className="row">
              {user && <span className="muted header-email">{user.email}</span>}
              <button type="button" className="btn" onClick={logout}>
                Log out
              </button>
            </div>
          )}
        </div>
      </header>
      <main id="main" className="container main" tabIndex={-1}>
        <Outlet />
      </main>
    </>
  );
}
