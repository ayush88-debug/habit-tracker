import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

// Import components (will create these next)
import HabitCard from '../components/habits/HabitCard';

const Dashboard = () => {
  const [habits, setHabits] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeFilter, setActiveFilter] = useState('all');
  
  const { api, user } = useAuth();

  useEffect(() => {
    const fetchHabits = async () => {
      try {
        setLoading(true);
        const res = await api.get('/habits');
        setHabits(res.data);
        setError(null);
      } catch (err) {
        console.error('Error fetching habits:', err);
        setError('Failed to load your habits. Please try again.');
      } finally {
        setLoading(false);
      }
    };

    fetchHabits();
  }, [api]);

  // Filter habits by category
  const filteredHabits = activeFilter === 'all' 
    ? habits 
    : habits.filter(habit => habit.category === activeFilter);

  // Group by category for statistics
  const habitsByCategory = habits.reduce((acc, habit) => {
    acc[habit.category] = (acc[habit.category] || 0) + 1;
    return acc;
  }, {});

  // Calculate streaks and completion stats
  const totalHabits = habits.length;
  const completedToday = habits.filter(habit => habit.completedToday).length;
  const maxStreak = Math.max(...habits.map(habit => habit.streak), 0);

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">Your Habits</h1>
        <Link to="/habits/create" className="btn btn-primary">
          <span className="flex items-center">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-1" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M10 5a1 1 0 011 1v3h3a1 1 0 110 2h-3v3a1 1 0 11-2 0v-3H6a1 1 0 110-2h3V6a1 1 0 011-1z" clipRule="evenodd" />
            </svg>
            Add Habit
          </span>
        </Link>
      </div>

      {/* Dashboard Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <div className="card p-4 flex items-center">
          <div className="bg-blue-100 p-3 rounded-full mr-4">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
            </svg>
          </div>
          <div>
            <p className="text-gray-600 text-sm">Total Habits</p>
            <p className="text-2xl font-bold">{totalHabits}</p>
          </div>
        </div>
        <div className="card p-4 flex items-center">
          <div className="bg-green-100 p-3 rounded-full mr-4">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
          </div>
          <div>
            <p className="text-gray-600 text-sm">Completed Today</p>
            <p className="text-2xl font-bold">{completedToday} / {totalHabits}</p>
          </div>
        </div>
        <div className="card p-4 flex items-center">
          <div className="bg-purple-100 p-3 rounded-full mr-4">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-purple-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
            </svg>
          </div>
          <div>
            <p className="text-gray-600 text-sm">Longest Streak</p>
            <p className="text-2xl font-bold">{maxStreak} days</p>
          </div>
        </div>
      </div>

      {/* Category Filter */}
      <div className="flex mb-6 overflow-x-auto pb-2">
        <button
          className={`px-4 py-2 rounded-full mr-2 ${activeFilter === 'all' ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-800'}`}
          onClick={() => setActiveFilter('all')}
        >
          All
        </button>
        <button
          className={`px-4 py-2 rounded-full mr-2 ${activeFilter === 'health' ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-800'}`}
          onClick={() => setActiveFilter('health')}
        >
          Health
        </button>
        <button
          className={`px-4 py-2 rounded-full mr-2 ${activeFilter === 'productivity' ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-800'}`}
          onClick={() => setActiveFilter('productivity')}
        >
          Productivity
        </button>
        <button
          className={`px-4 py-2 rounded-full mr-2 ${activeFilter === 'learning' ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-800'}`}
          onClick={() => setActiveFilter('learning')}
        >
          Learning
        </button>
        <button
          className={`px-4 py-2 rounded-full mr-2 ${activeFilter === 'personal' ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-800'}`}
          onClick={() => setActiveFilter('personal')}
        >
          Personal
        </button>
        <button
          className={`px-4 py-2 rounded-full ${activeFilter === 'other' ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-800'}`}
          onClick={() => setActiveFilter('other')}
        >
          Other
        </button>
      </div>

      {/* Loading, Error, or Empty States */}
      {loading ? (
        <div className="text-center py-10">
          <div className="spinner"></div>
          <p className="mt-2 text-gray-600">Loading your habits...</p>
        </div>
      ) : error ? (
        <div className="bg-red-100 text-red-700 p-4 rounded-md">
          <p>{error}</p>
          <button 
            onClick={() => window.location.reload()} 
            className="text-red-700 font-medium underline mt-2"
          >
            Try again
          </button>
        </div>
      ) : filteredHabits.length === 0 ? (
        <div className="text-center py-10 bg-gray-50 rounded-lg">
          {habits.length === 0 ? (
            <>
              <p className="text-gray-600 mb-4">You don't have any habits yet.</p>
              <Link to="/habits/create" className="btn btn-primary">
                Create your first habit
              </Link>
            </>
          ) : (
            <p className="text-gray-600">No habits in this category.</p>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredHabits.map(habit => (
            <HabitCard 
              key={habit._id} 
              habit={habit} 
              onUpdate={(updatedHabit) => {
                setHabits(habits.map(h => 
                  h._id === updatedHabit._id ? updatedHabit : h
                ));
              }}
              onDelete={(id) => {
                setHabits(habits.filter(h => h._id !== id));
              }}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default Dashboard;
