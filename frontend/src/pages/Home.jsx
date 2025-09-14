import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Home = () => {
  const { isAuthenticated } = useAuth();

  return (
    <div className="pt-10 pb-20">
      {/* Hero Section */}
      <div className="text-center mb-16">
        <h1 className="text-4xl md:text-5xl font-bold mb-6 text-gray-900">
          Build Better Habits, Together
        </h1>
        <p className="text-xl text-gray-600 max-w-2xl mx-auto mb-8">
          Track your daily habits, maintain streaks, and connect with friends for accountability and motivation.
        </p>
        <div className="flex justify-center space-x-4">
          {isAuthenticated ? (
            <Link to="/dashboard" className="btn btn-primary text-lg px-6 py-3">
              Go to Dashboard
            </Link>
          ) : (
            <>
              <Link to="/register" className="btn btn-primary text-lg px-6 py-3">
                Get Started
              </Link>
              <Link to="/login" className="btn btn-secondary text-lg px-6 py-3">
                Login
              </Link>
            </>
          )}
        </div>
      </div>

      {/* Features Section */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-16">
        <div className="card text-center p-8">
          <div className="bg-blue-100 p-4 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-4">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
            </svg>
          </div>
          <h2 className="text-xl font-bold mb-3 text-gray-900">Track Daily Habits</h2>
          <p className="text-gray-600">
            Create and track your habits with a simple check-in system. Build consistency and never break the chain.
          </p>
        </div>

        <div className="card text-center p-8">
          <div className="bg-green-100 p-4 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-4">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 8v8m-4-5v5m-4-2v2m-2 4h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
          </div>
          <h2 className="text-xl font-bold mb-3 text-gray-900">Visualize Progress</h2>
          <p className="text-gray-600">
            See your streaks, completion rates, and trends over time. Celebrate milestones and stay motivated.
          </p>
        </div>

        <div className="card text-center p-8">
          <div className="bg-purple-100 p-4 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-4">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-purple-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
            </svg>
          </div>
          <h2 className="text-xl font-bold mb-3 text-gray-900">Social Accountability</h2>
          <p className="text-gray-600">
            Connect with friends, share progress, and motivate each other. Stay accountable with your support network.
          </p>
        </div>
      </div>

      {/* Testimonials Section */}
      <div className="mb-16">
        <h2 className="text-2xl font-bold text-center mb-8 text-gray-900">What Our Users Say</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="card p-8">
            <div className="flex items-center mb-4">
              <div className="w-12 h-12 rounded-full bg-gray-300 mr-4"></div>
              <div>
                <h3 className="font-bold">Sarah J.</h3>
                <p className="text-gray-600 text-sm">Fitness Enthusiast</p>
              </div>
            </div>
            <p className="text-gray-700">
              "This app helped me maintain my workout routine for 60+ days straight. The social features keep me accountable when I'm tempted to skip a day!"
            </p>
          </div>
          <div className="card p-8">
            <div className="flex items-center mb-4">
              <div className="w-12 h-12 rounded-full bg-gray-300 mr-4"></div>
              <div>
                <h3 className="font-bold">Michael T.</h3>
                <p className="text-gray-600 text-sm">Software Developer</p>
              </div>
            </div>
            <p className="text-gray-700">
              "I've tried many habit trackers, but this one stands out with its clean interface and social features. I'm finally consistent with my coding practice."
            </p>
          </div>
        </div>
      </div>

      {/* CTA Section */}
      <div className="text-center bg-blue-50 p-8 rounded-lg">
        <h2 className="text-2xl font-bold mb-4 text-gray-900">Ready to Build Better Habits?</h2>
        <p className="text-lg text-gray-600 mb-6 max-w-2xl mx-auto">
          Join thousands of users who are transforming their lives through consistent daily actions.
        </p>
        {isAuthenticated ? (
          <Link to="/dashboard" className="btn btn-primary text-lg px-6 py-3">
            Go to Dashboard
          </Link>
        ) : (
          <Link to="/register" className="btn btn-primary text-lg px-6 py-3">
            Get Started for Free
          </Link>
        )}
      </div>
    </div>
  );
};

export default Home;
