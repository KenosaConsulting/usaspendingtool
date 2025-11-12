import { Link } from 'react-router-dom';

export const Header = () => {
  return (
    <header className="border-b bg-white">
      <div className="container mx-auto px-4 py-4">
        <nav className="flex items-center justify-between">
          <div className="text-xl font-bold">USASpending Intelligence</div>
          <div className="flex gap-6">
            <Link to="/" className="hover:text-blue-600">Dashboard</Link>
            <Link to="/opportunities" className="hover:text-blue-600">Opportunities</Link>
            <Link to="/contractors" className="hover:text-blue-600">Contractors</Link>
            <Link to="/documents" className="hover:text-blue-600">Documents</Link>
            <Link to="/query-builder" className="hover:text-blue-600">Query Builder</Link>
          </div>
        </nav>
      </div>
    </header>
  );
};
