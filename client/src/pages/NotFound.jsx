import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <div className="shell grid min-h-[60vh] place-items-center gap-4 text-center">
      <p className="font-display text-7xl text-accent">404</p>
      <h1 className="font-display text-3xl">This page took a wrong turn.</h1>
      <p className="max-w-sm text-sm text-white/50">The link may be old, or the shoe may have sold out and been retired.</p>
      <div className="flex gap-3">
        <Link to="/" className="btn-primary">Back home</Link>
        <Link to="/shop" className="btn-ghost">Shop all</Link>
      </div>
    </div>
  );
}
