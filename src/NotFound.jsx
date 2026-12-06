import { Link } from 'react-router-dom';

export function NotFound() {
  return (
    <main id="main-content" className="shell notfound" tabIndex={-1}>
      <p className="eyebrow">404</p>
      <h1>Page not found</h1>
      <Link className="button button-primary" to="/#projects">Browse projects</Link>
    </main>
  );
}
