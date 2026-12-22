import React from 'react';
import { Routes, Route, Link, useLocation } from 'react-router-dom';
import Dashboard from './components/Dashboard';
import CreationWorkflow from './components/CreationWorkflow';
import { APP_NAME } from './constants';
import { HomeIcon, PlusCircleIcon, SparklesIcon } from './components/icons';

const App: React.FC = () => {
  const location = useLocation();

  return (
    <div className="min-h-screen flex flex-col bg-zinc-950 text-zinc-100">
      <header className="bg-zinc-950/90 backdrop-blur border-b border-zinc-800 sticky top-0 z-50">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <Link
              to="/"
              className="flex items-center gap-2.5 text-white hover:text-indigo-300 transition-colors"
            >
              <span className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center shadow-sm">
                <SparklesIcon className="w-5 h-5 text-white" />
              </span>
              <span className="text-lg sm:text-xl font-semibold tracking-tight whitespace-nowrap">
                {APP_NAME}
              </span>
            </Link>

            <nav className="flex items-center gap-2">
              <Link
                to="/"
                className={`px-3 py-2 rounded-lg text-sm font-medium flex items-center gap-2 transition-colors ${
                  location.pathname === '/'
                    ? 'bg-zinc-800 text-white'
                    : 'text-zinc-400 hover:bg-zinc-900 hover:text-white'
                }`}
              >
                <HomeIcon className="w-4 h-4" />
                <span className="hidden sm:inline">Projects</span>
              </Link>
              <Link
                to="/create"
                className={`px-3.5 py-2 rounded-lg text-sm font-medium flex items-center gap-2 transition-colors ${
                  location.pathname === '/create'
                    ? 'bg-indigo-600 text-white'
                    : 'bg-indigo-600/90 hover:bg-indigo-500 text-white'
                }`}
              >
                <PlusCircleIcon className="w-4 h-4" />
                <span>Create</span>
              </Link>
            </nav>
          </div>
        </div>
      </header>

      <main className="flex-grow container mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/create" element={<CreationWorkflow />} />
        </Routes>
      </main>

      <footer className="border-t border-zinc-900 text-center py-4 text-xs text-zinc-500">
        &copy; {new Date().getFullYear()} {APP_NAME}
      </footer>
    </div>
  );
};

export default App;
