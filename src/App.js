// src/App.js
import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import RaceCalendar from './pages/RaceCalendar';
import RaceDetail from './pages/RaceDetail';
import Standings from './pages/Standings';
import DriversList from './pages/DriversList';
import DriverProfile from './pages/DriverProfile';
import TeamsList from './pages/TeamsList';
import TeamPage from './pages/TeamPage';
import AdminRaceResults from './pages/AdminRaceResults';
// Tailwind styles are imported via src/index.css

function App() {
  return (
    <Router>
      <div className="min-h-screen">
        <Navbar />
        <Routes>
          <Route path="/" element={<RaceCalendar />} />
          <Route path="/races" element={<RaceCalendar />} />
          <Route path="/race/:id" element={<RaceDetail />} />
          <Route path="/standings" element={<Standings />} />
          <Route path="/drivers" element={<DriversList />} />
          <Route path="/driver/:id" element={<DriverProfile />} />
          <Route path="/teams" element={<TeamsList />} />
          <Route path="/team/:id" element={<TeamPage />} />
          <Route path="/admin/race-results" element={<AdminRaceResults />} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;