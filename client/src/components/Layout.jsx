import { Link, useLocation } from 'react-router-dom';

const nav = [
  { to: '/', label: 'Home' },
  { to: '/services', label: 'Services' },
  { to: '/contact', label: 'Contact' },
  { to: '/admin', label: 'Admin' },
];

export default function Layout({ children }) {
  const location = useLocation();
  const isAdmin = location.pathname === '/admin';

  return (
    <div className="min-h-screen flex flex-col bg-clinic-50/30">
      <header className="bg-white border-b border-clinic-200/60 shadow-sm">
        <div className="max-w-5xl mx-auto px-4 py-4 flex items-center justify-between">
          <Link to="/" className="text-xl font-semibold text-clinic-800">
            Sunrise Family Clinic
          </Link>
          <nav className="flex gap-6">
            {nav.map(({ to, label }) => (
              <Link
                key={to}
                to={to}
                className={`text-sm font-medium transition ${
                  location.pathname === to
                    ? 'text-clinic-600'
                    : 'text-gray-600 hover:text-clinic-600'
                }`}
              >
                {label}
              </Link>
            ))}
          </nav>
        </div>
      </header>
      <main className="flex-1 max-w-5xl w-full mx-auto px-4 py-8">
        {children}
      </main>
      <footer className="border-t border-clinic-200/60 bg-white py-6 text-center text-sm text-gray-500">
        © {new Date().getFullYear()} Sunrise Family Clinic. Demo project.
      </footer>
    </div>
  );
}
