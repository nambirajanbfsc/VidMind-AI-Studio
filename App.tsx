
import React from 'react';
import { Routes, Route, Link, useLocation } from 'react-router-dom';
import Dashboard from './components/Dashboard';
import CreationWorkflow from './components/CreationWorkflow';
import { APP_NAME } from './constants';
import { HomeIcon, PlusCircleIcon, UserCircleIcon, BellIcon, ArrowUpCircleIcon } from './components/icons';

const App: React.FC = () => {
  const location = useLocation();

  return (
    <div className="min-h-screen flex flex-col bg-gray-900 text-gray-100">
      <header className="bg-violet-800 shadow-md sticky top-0 z-50">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <Link
              to="/"
              className="font-bold text-pink-400 hover:text-pink-300 transition-colors"
              style={{
                // text-2xl is 1.5rem. Clamp allows responsive font size.
                // min size, preferred (viewport-based), max size
                fontSize: 'clamp(1.4rem, 4.5vw, 1.85rem)', 
                whiteSpace: 'nowrap', // Ensures title stays on a single line
                // 3D effect using text shadows with theme colors
                // Format: offsetX offsetY blur color
                textShadow: `
                  1px 1px 0px #7c3aed, /* violet-600 */
                  2px 2px 0px #6d28d9, /* violet-700 */
                  3px 3px 3px rgba(0,0,0,0.25) /* Softer, general drop shadow */
                `
              }}
            >
              {APP_NAME}
            </Link>
            <nav className="flex items-center space-x-1 sm:space-x-4">
              <Link
                to="/"
                className={`px-2 sm:px-3 py-2 rounded-md text-xs sm:text-sm font-medium flex items-center space-x-1 sm:space-x-2 transition-colors ${
                  location.pathname === '/' ? 'bg-pink-500 text-white' : 'text-gray-200 hover:bg-violet-700 hover:text-white'
                }`}
              >
                <HomeIcon className="w-4 h-4 sm:w-5 sm:h-5" />
                <span className="hidden sm:inline">Dashboard</span>
              </Link>
              <Link
                to="/create"
                className={`px-2 sm:px-3 py-2 rounded-md text-xs sm:text-sm font-medium flex items-center space-x-1 sm:space-x-2 transition-colors ${
                  location.pathname === '/create' ? 'bg-pink-500 text-white' : 'text-gray-200 hover:bg-violet-700 hover:text-white'
                }`}
              >
                <PlusCircleIcon className="w-4 h-4 sm:w-5 sm:h-5" />
                <span className="hidden sm:inline">Create New</span>
              </Link>
              <button className="p-1.5 sm:p-2 rounded-full text-gray-300 hover:text-white hover:bg-violet-700 transition-colors" aria-label="Notifications">
                <BellIcon className="h-5 w-5 sm:h-6 sm:w-6" />
              </button>
              <button className="p-1.5 sm:p-2 rounded-full text-gray-300 hover:text-white hover:bg-violet-700 transition-colors" aria-label="User profile">
                <UserCircleIcon className="h-5 w-5 sm:h-6 sm:w-6" />
              </button>
              <button className="px-2 sm:px-4 py-1.5 sm:py-2 text-xs sm:text-sm font-medium text-white bg-green-500 hover:bg-green-600 rounded-md flex items-center space-x-1 sm:space-x-2 transition-colors">
                <ArrowUpCircleIcon className="w-4 h-4 sm:w-5 sm:h-5" />
                <span className="hidden sm:inline">Upgrade</span>
              </button>
            </nav>
          </div>
        </div>
      </header>

      <main className="flex-grow container mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/create" element={<CreationWorkflow />} />
        </Routes>
      </main>

      <footer className="bg-violet-900 text-center py-4 text-sm text-violet-200">
        © {new Date().getFullYear()} {APP_NAME}. All rights reserved.
      </footer>
    </div>
  );
};

export default App;
