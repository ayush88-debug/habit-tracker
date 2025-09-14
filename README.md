# Habit Tracker Web App

A full-stack application for tracking habits, maintaining streaks, and connecting with friends for accountability.

## Features

- **User Authentication**: Register, login, and secure user sessions
- **Habit Management**: Create, edit, and delete personal habits
- **Progress Tracking**: Check-in daily, maintain streaks, and view completion rates
- **Social Accountability**: Follow friends and view their activity feed

## Tech Stack

### Frontend
- React
- React Router
- Tailwind CSS
- Axios

### Backend
- Node.js
- Express
- MongoDB
- JWT Authentication

## Setup Instructions

### Prerequisites
- Node.js
- MongoDB

### Backend Setup
1. Navigate to the backend directory:
   ```
   cd backend
   ```

2. Install dependencies:
   ```
   npm install
   ```

3. Create a `.env` file with the following variables:
   ```
   PORT=5000
   MONGO_URI=mongodb://localhost:27017/habit-tracker
   JWT_SECRET=your_jwt_secret_key
   ```

4. Start the server:
   ```
   npm run dev
   ```

### Frontend Setup
1. Navigate to the frontend directory:
   ```
   cd frontend
   ```

2. Install dependencies:
   ```
   npm install
   ```

3. Start the development server:
   ```
   npm run dev
   ```

## API Endpoints

### Auth Routes
- `POST /api/auth/register` - Register a new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user

### Habit Routes
- `GET /api/habits` - Get all habits for current user
- `GET /api/habits/:id` - Get a specific habit
- `POST /api/habits` - Create a new habit
- `PUT /api/habits/:id` - Update a habit
- `DELETE /api/habits/:id` - Delete a habit
- `POST /api/habits/:id/track` - Track a habit completion
- `GET /api/habits/:id/completions` - Get habit completions

### User Routes
- `GET /api/users/search` - Search for users
- `POST /api/users/:id/follow` - Follow a user
- `POST /api/users/:id/unfollow` - Unfollow a user
- `GET /api/users/following` - Get users that the current user is following
- `GET /api/users/followers` - Get followers of the current user
- `GET /api/users/activity` - Get friend activity feed
- `GET /api/users/:id` - Get user profile

## License
MIT
