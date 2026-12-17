import { Link } from "react-router";

export function NotFoundPage() {
  return (
    <section className="card auth-card">
      <title>Page not found | FastAPI React Starter</title>
      <h1>Page not found</h1>
      <p className="muted">The page you are looking for does not exist or has moved.</p>
      <Link to="/" className="btn btn-primary">
        Go home
      </Link>
    </section>
  );
}
