
import React from 'react';
import { Link } from 'react-router-dom';
import { PlusCircleIcon, PencilIcon, TrashIcon } from './icons';

interface RecentProject {
  id: string;
  title: string;
  thumbnailUrl: string;
  createdAt: string;
}

const mockRecentProjects: RecentProject[] = [
  { id: '1', title: 'My Awesome Adventure', thumbnailUrl: 'https://picsum.photos/seed/project1/300/200', createdAt: '2 days ago' },
  { id: '2', title: 'Tech Review Weekly', thumbnailUrl: 'https://picsum.photos/seed/project2/300/200', createdAt: '5 days ago' },
  { id: '3', title: 'Cooking with AI', thumbnailUrl: 'https://picsum.photos/seed/project3/300/200', createdAt: '1 week ago' },
  { id: '4', title: 'Travel Vlog: Japan', thumbnailUrl: 'https://picsum.photos/seed/project4/300/200', createdAt: '2 weeks ago' },
];


const Dashboard: React.FC = () => {
  return (
    <div className="space-y-8">
      <section className="bg-violet-800 p-8 rounded-lg shadow-xl text-center">
        <h1 className="text-4xl font-bold text-pink-400 mb-4">
          Create Stunning AI Content in Seconds
        </h1>
        <p className="text-lg text-gray-200 mb-6 max-w-2xl mx-auto">
          Unleash your creativity with VidMind AI Studio. Transform your ideas into professional-quality videos and songs effortlessly.
        </p>
        <Link
          to="/create"
          className="inline-flex items-center justify-center px-8 py-4 bg-pink-500 hover:bg-pink-600 text-white font-semibold rounded-lg shadow-md transition-transform transform hover:scale-105"
        >
          <PlusCircleIcon className="w-6 h-6 mr-2" />
          Create New Project
        </Link>
      </section>

      <section>
        <h2 className="text-2xl font-semibold mb-6 text-gray-100">Recent Projects</h2>
        {mockRecentProjects.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {mockRecentProjects.map((project) => (
              <div key={project.id} className="bg-violet-800 rounded-lg shadow-lg overflow-hidden group">
                <img src={project.thumbnailUrl} alt={project.title} className="w-full h-48 object-cover" />
                <div className="p-4">
                  <h3 className="text-lg font-semibold text-gray-50 mb-1 truncate">{project.title}</h3>
                  <p className="text-sm text-gray-300 mb-3">{project.createdAt}</p>
                  <div className="flex space-x-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button className="flex-1 text-sm bg-violet-600 hover:bg-violet-700 text-white px-3 py-1.5 rounded-md flex items-center justify-center space-x-1 transition-colors">
                      <PencilIcon className="w-4 h-4" />
                      <span>Edit</span>
                    </button>
                    <button className="flex-1 text-sm bg-red-500 hover:bg-red-600 text-white px-3 py-1.5 rounded-md flex items-center justify-center space-x-1 transition-colors">
                      <TrashIcon className="w-4 h-4" />
                      <span>Delete</span>
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-10 bg-violet-800 rounded-lg">
            <p className="text-gray-300">You haven't created any projects yet.</p>
            <p className="text-gray-300">Click "Create New Project" to get started!</p>
          </div>
        )}
      </section>
    </div>
  );
};

export default Dashboard;