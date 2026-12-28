import { Link } from 'react-router-dom';

export default function NotFoundPage() {
  return (
    <div className="grid min-h-[80vh] place-items-center px-6 pt-[76px] text-center">
      <div>
        <h1 className="text-5xl font-extrabold">This page is not here</h1>
        <p className="mt-4 text-mute">The address may be mistyped.</p>
        <Link to="/salons" className="btn-dark mt-8">Find a salon</Link>
      </div>
    </div>
  );
}
