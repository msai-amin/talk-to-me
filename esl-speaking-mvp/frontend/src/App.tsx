/**
 * Main App Component - The root of our application
 * 
 * This component sets up:
 * 1. The overall layout (header with navigation)
 * 2. Routing between different pages
 * 3. The main content area
 * 
 * Think of it as the "house" that contains all our different "rooms" (pages).
 */
import { Routes, Route } from 'react-router-dom'
import Home from './pages/Home'           // Main practice page
import AttemptPage from './pages/Attempt' // Results page after recording
import Trends from './pages/Trends'       // Progress tracking page

function App() {
  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <h1 className="text-2xl font-bold text-gray-900">
              ESL Speaking Test Coach
            </h1>
            <nav className="flex space-x-8">
              <a href="/" className="text-gray-600 hover:text-gray-900">Home</a>
              <a href="/trends" className="text-gray-600 hover:text-gray-900">Trends</a>
            </nav>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/attempt/:id" element={<AttemptPage />} />
          <Route path="/trends" element={<Trends />} />
        </Routes>
      </main>
    </div>
  )
}

export default App
