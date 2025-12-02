// src/pages/DriverProfile.js - F1 Official Style Complete Profile
import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { api } from '../services/api';
import Card from '../components/Card';
import './DriverProfile.css';

function DriverProfile() {
  const { id } = useParams();
  const [driver, setDriver] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.getDriverById(id).then(data => {
      setDriver(data);
      setLoading(false);
    });
  }, [id]);

  // Team colors mapping
  const teamColors = {
    'McLaren': { primary: '#FF8000', secondary: '#FF9500', gradient: 'linear-gradient(135deg, #FF8000 0%, #FFB75D 100%)' },
    'Ferrari': { primary: '#DC0000', secondary: '#FF0000', gradient: 'linear-gradient(135deg, #DC0000 0%, #FF4747 100%)' },
    'Red Bull Racing': { primary: '#0600EF', secondary: '#1E3A8A', gradient: 'linear-gradient(135deg, #0600EF 0%, #3B5BFF 100%)' },
    'Mercedes': { primary: '#00D2BE', secondary: '#00F0D9', gradient: 'linear-gradient(135deg, #00D2BE 0%, #6AFAE5 100%)' },
    'Aston Martin': { primary: '#006F62', secondary: '#00857A', gradient: 'linear-gradient(135deg, #006F62 0%, #00B89A 100%)' },
    'Alpine': { primary: '#0090FF', secondary: '#1E9FFF', gradient: 'linear-gradient(135deg, #0090FF 0%, #52B8FF 100%)' },
    'Williams': { primary: '#005AFF', secondary: '#1E6FFF', gradient: 'linear-gradient(135deg, #005AFF 0%, #3D87FF 100%)' },
    'Racing Bulls': { primary: '#0600EF', secondary: '#1E3A8A', gradient: 'linear-gradient(135deg, #0600EF 0%, #3B5BFF 100%)' },
    'Kick Sauber': { primary: '#00E700', secondary: '#00FF00', gradient: 'linear-gradient(135deg, #00E700 0%, #66FF66 100%)' },
    'Haas': { primary: '#787878', secondary: '#9E9E9E', gradient: 'linear-gradient(135deg, #787878 0%, #B4B4B4 100%)' }
  };

  const getTeamColor = (teamName) => {
    return teamColors[teamName] || { primary: '#666666', secondary: '#888888', gradient: 'linear-gradient(135deg, #666666 0%, #888888 100%)' };
  };

  if (loading) return <div className="loading">Loading driver profile...</div>;
  if (!driver) return <div className="loading">Driver not found</div>;

  const teamColor = getTeamColor(driver.team);

  return (
    <div className="driver-profile-page">
      {/* Hero Banner */}
      <div 
        className="driver-hero-banner"
        style={{ background: teamColor.gradient }}
      >
        <div className="hero-diagonal-stripes"></div>
        <div className="container hero-container">
          <div className="hero-content">
            <div className="driver-number-hero">#{driver.number}</div>
            <h1 className="driver-name-hero">
              <span className="firstname">{driver.name.split(' ')[0]}</span>
              <span className="lastname">{driver.name.split(' ').slice(1).join(' ')}</span>
            </h1>
            <div className="driver-meta">
              <span className="meta-item">{driver.nationality}</span>
              <span className="meta-divider">|</span>
              <span className="meta-item">{driver.team}</span>
            </div>
          </div>
          <div className="hero-photo">
            <img src={driver.photoUrl} alt={driver.name} />
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="container profile-content">
        
        {/* Statistics Section */}
        <section className="stats-section">
          <h2 className="section-title">STATISTICS</h2>
          
          <div className="stats-grid">
            {/* 2025 Season Stats */}
            <Card className="stats-card season-stats">
              <h3 className="stats-card-title">2025 SEASON</h3>
              <div className="stats-row">
                <div className="stat-box">
                  <div className="stat-label">Season Position</div>
                  <div className="stat-value highlight" style={{color: teamColor.primary}}>3rd</div>
                </div>
                <div className="stat-box">
                  <div className="stat-label">Grand Prix Entries</div>
                  <div className="stat-value">7</div>
                </div>
              </div>
              <div className="stats-row">
                <div className="stat-box">
                  <div className="stat-label">Grand Prix Wins</div>
                  <div className="stat-value">{driver.wins}</div>
                </div>
                <div className="stat-box">
                  <div className="stat-label">Grand Prix Podiums</div>
                  <div className="stat-value">{driver.podiums}</div>
                </div>
              </div>
              <div className="stats-row">
                <div className="stat-box">
                  <div className="stat-label">Grand Prix Poles</div>
                  <div className="stat-value">7</div>
                </div>
                <div className="stat-box">
                  <div className="stat-label">Grand Prix Top 10s</div>
                  <div className="stat-value">7</div>
                </div>
              </div>
              <div className="stats-row">
                <div className="stat-box">
                  <div className="stat-label">Sprint Races</div>
                  <div className="stat-value">2</div>
                </div>
                <div className="stat-box">
                  <div className="stat-label">Sprint Podiums</div>
                  <div className="stat-value">2</div>
                </div>
              </div>
              <div className="stats-row full-width">
                <div className="stat-box">
                  <div className="stat-label">Fastest Laps</div>
                  <div className="stat-value">1</div>
                </div>
              </div>
            </Card>

            {/* Career Stats */}
            <Card className="stats-card career-stats">
              <h3 className="stats-card-title">CAREER STATS</h3>
              <div className="stats-row">
                <div className="stat-box">
                  <div className="stat-label">Grand Prix Entered</div>
                  <div className="stat-value">228</div>
                </div>
                <div className="stat-box">
                  <div className="stat-label">Career Points</div>
                  <div className="stat-value highlight" style={{color: teamColor.primary}}>3329.5</div>
                </div>
              </div>
              <div className="stats-row">
                <div className="stat-box">
                  <div className="stat-label">Highest Race Finish</div>
                  <div className="stat-value">1 (x{driver.wins})</div>
                </div>
                <div className="stat-box">
                  <div className="stat-label">Highest Grid Position</div>
                  <div className="stat-value">1</div>
                </div>
              </div>
              <div className="stats-row">
                <div className="stat-box">
                  <div className="stat-label">Podiums</div>
                  <div className="stat-value">122</div>
                </div>
                <div className="stat-box">
                  <div className="stat-label">Pole Positions</div>
                  <div className="stat-value">47</div>
                </div>
              </div>
              <div className="stats-row">
                <div className="stat-box">
                  <div className="stat-label">World Championships</div>
                  <div className="stat-value">{driver.championships}</div>
                </div>
                <div className="stat-box">
                  <div className="stat-label">DNFs</div>
                  <div className="stat-value">33</div>
                </div>
              </div>
            </Card>
          </div>
        </section>

        {/* Biography Section */}
        <section className="biography-section">
          <h2 className="section-title">BIOGRAPHY</h2>
          
          <Card className="biography-card">
            <div className="biography-grid">
              <div className="bio-photo">
                <img src={driver.photoUrl} alt={driver.name} />
              </div>
              <div className="bio-content">
                <p className="bio-text">
                  {driver.bio}
                </p>
                
                <div className="bio-details">
                  <div className="bio-detail-row">
                    <span className="bio-label">Date of Birth</span>
                    <span className="bio-value">
                      {new Date(driver.birthDate).toLocaleDateString('en-US', { 
                        year: 'numeric', 
                        month: 'long', 
                        day: 'numeric' 
                      })}
                    </span>
                  </div>
                  <div className="bio-detail-row">
                    <span className="bio-label">Place of Birth</span>
                    <span className="bio-value">Hasselt, Belgium</span>
                  </div>
                  <div className="bio-detail-row">
                    <span className="bio-label">Nationality</span>
                    <span className="bio-value">{driver.nationality}</span>
                  </div>
                  <div className="bio-detail-row">
                    <span className="bio-label">Career Start</span>
                    <span className="bio-value">{driver.careerStart}</span>
                  </div>
                  <div className="bio-detail-row">
                    <span className="bio-label">Current Team</span>
                    <span className="bio-value">{driver.team}</span>
                  </div>
                </div>
              </div>
            </div>
          </Card>
        </section>

        {/* Results Archive */}
        <section className="results-section">
          <div className="section-header-with-button">
            <h2 className="section-title">RESULTS ARCHIVE</h2>
            <button className="btn-results-archive">Full season results</button>
          </div>

          <Card className="results-card">
            <div className="results-table-wrapper">
              <table className="results-table">
                <thead>
                  <tr>
                    <th>RACE</th>
                    <th>DATE</th>
                    <th>CAR</th>
                    <th>RACE POSITION</th>
                    <th>PTS</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td className="race-name">Monaco Grand Prix</td>
                    <td>25/05/2025</td>
                    <td>{driver.team}</td>
                    <td><span className="position-badge podium">3</span></td>
                    <td>15</td>
                  </tr>
                  <tr>
                    <td className="race-name">Emilia Romagna Grand Prix</td>
                    <td>18/05/2025</td>
                    <td>{driver.team}</td>
                    <td><span className="position-badge">5</span></td>
                    <td>10</td>
                  </tr>
                  <tr>
                    <td className="race-name">Miami Grand Prix</td>
                    <td>04/05/2025</td>
                    <td>{driver.team}</td>
                    <td><span className="position-badge">4</span></td>
                    <td>12</td>
                  </tr>
                  <tr>
                    <td className="race-name">Chinese Grand Prix</td>
                    <td>06/04/2025</td>
                    <td>{driver.team}</td>
                    <td><span className="position-badge podium">2</span></td>
                    <td>18</td>
                  </tr>
                  <tr>
                    <td className="race-name">Japanese Grand Prix</td>
                    <td>30/03/2025</td>
                    <td>{driver.team}</td>
                    <td><span className="position-badge podium">1</span></td>
                    <td>25</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </Card>
        </section>

      </div>
    </div>
  );
}

export default DriverProfile;