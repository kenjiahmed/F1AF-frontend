// src/pages/TeamPage.js — Complete working version
import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { api } from '../services/api';
import './TeamPage.css';

function TeamPage() {
  const { id } = useParams();
  const [team, setTeam] = useState(null);
  const [drivers, setDrivers] = useState([]);
  const [activeTab, setActiveTab] = useState('drivers');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;

    Promise.all([api.getTeamById(id), api.getDrivers()])
      .then(([teamData, driversData]) => {
        if (!mounted) return;

        if (!teamData) {
          setTeam(null);
          setDrivers([]);
          setLoading(false);
          return;
        }

        setTeam(teamData);

        const list = Array.isArray(driversData) ? driversData : [];
        const teamIdNum = Number(id);
        const teamName = (teamData.name || '').trim().toLowerCase();

        const teamDrivers = list.filter(d => {
          const dTeamId = Number(d?.teamId);
          const byId = dTeamId === Number(teamData?.id) || dTeamId === teamIdNum;
          const dName = (d?.team || '').trim().toLowerCase();
          const byName = dName === teamName;
          return byId || byName;
        });

        setDrivers(teamDrivers);
        setLoading(false);
      })
      .catch(err => {
        console.error('Error loading team:', err);
        if (mounted) {
          setTeam(null);
          setDrivers([]);
          setLoading(false);
        }
      });

    return () => { mounted = false; };
  }, [id]);

  const teamColors = {
    'McLaren': { primary: '#FF8000', gradient: 'linear-gradient(135deg, #FF8000 0%, #FFB75D 100%)' },
    'Ferrari': { primary: '#DC0000', gradient: 'linear-gradient(135deg, #DC0000 0%, #FF4747 100%)' },
    'Red Bull Racing': { primary: '#0600EF', gradient: 'linear-gradient(135deg, #0600EF 0%, #3B5BFF 100%)' },
    'Mercedes': { primary: '#00D2BE', gradient: 'linear-gradient(135deg, #00D2BE 0%, #6AFAE5 100%)' },
    'Aston Martin': { primary: '#006F62', gradient: 'linear-gradient(135deg, #006F62 0%, #00B89A 100%)' },
    'Alpine': { primary: '#0090FF', gradient: 'linear-gradient(135deg, #0090FF 0%, #52B8FF 100%)' },
    'Williams': { primary: '#005AFF', gradient: 'linear-gradient(135deg, #005AFF 0%, #3D87FF 100%)' },
    'Racing Bulls': { primary: '#0600EF', gradient: 'linear-gradient(135deg, #0600EF 0%, #3B5BFF 100%)' },
    'Kick Sauber': { primary: '#00E700', gradient: 'linear-gradient(135deg, #00E700 0%, #66FF66 100%)' },
    'Haas': { primary: '#787878', gradient: 'linear-gradient(135deg, #787878 0%, #B4B4B4 100%)' }
  };

  const getTeamColor = (teamName) => {
    return teamColors[teamName] || { primary: '#666666', gradient: 'linear-gradient(135deg, #666666 0%, #888888 100%)' };
  };

  if (loading) return <div className="loading-page">Loading team details...</div>;
  if (!team) return <div className="loading-page">Team not found</div>;

  const teamColor = getTeamColor(team.name);

  return (
    <div className="team-detail-page">
      {/* Hero Banner */}
      <div className="team-hero" style={{ background: teamColor.gradient }}>
        <div className="hero-pattern"></div>
        
        <div className="container">
          <Link to="/teams" className="back-button">← All teams</Link>
        </div>

        <div className="hero-content-wrapper">
          <div className="container">
            <div className="hero-grid">
              <div className="hero-left">
                <div className="team-logo-large">
                  <img src={team.logoUrl} alt={team.name} />
                </div>
                <h1 className="team-name-hero">{team.name}</h1>
                <div className="hero-drivers-names">
                  {drivers.map(driver => (
                    <div key={driver.id} className="hero-driver-name">{driver.name}</div>
                  ))}
                </div>
              </div>

              <div className="hero-car-image">
                <img src={team.logoUrl} alt={`${team.name} Car`} className="car-render" />
              </div>
            </div>
          </div>
        </div>

        <div className="team-name-stripe">
          <h1>{team.name.toUpperCase()}</h1>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="team-nav-tabs">
        <div className="container">
          <div className="tabs-wrapper">
            <button 
              className={`tab ${activeTab === 'drivers' ? 'active' : ''}`}
              onClick={() => setActiveTab('drivers')}
              style={activeTab === 'drivers' ? { borderBottomColor: teamColor.primary } : {}}
            >
              Drivers
            </button>
            <button 
              className={`tab ${activeTab === 'statistics' ? 'active' : ''}`}
              onClick={() => setActiveTab('statistics')}
              style={activeTab === 'statistics' ? { borderBottomColor: teamColor.primary } : {}}
            >
              Statistics
            </button>
            <button 
              className={`tab ${activeTab === 'profile' ? 'active' : ''}`}
              onClick={() => setActiveTab('profile')}
              style={activeTab === 'profile' ? { borderBottomColor: teamColor.primary } : {}}
            >
              Profile
            </button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="container team-content">
        
        {/* Drivers Tab */}
        {activeTab === 'drivers' && (
          <>
            <h2 className="section-title">DRIVERS:   </h2>
            {drivers.length === 0 ? (
              <p style={{color:'var(--color-text-secondary)'}}>No drivers found for this team.</p>
            ) : (
              <div className="drivers-grid-detailed">
                {drivers.map(driver => (
                  <Link to={`/driver/${driver.id}`} key={driver.id} className="driver-detail-card">
                    <div className="driver-card-header" style={{ background: teamColor.gradient }}>
                      <div className="driver-number-large">#{driver.number}</div>
                      <img 
                        src={driver.photoUrl} 
                        alt={driver.name}
                        className="driver-photo-large"
                        onError={(e) => { e.target.style.display = 'none'; }}
                      />
                    </div>
                    <div className="driver-card-content">
                      <h3 className="driver-name-large">
                        <span className="firstname">{driver.name?.split(' ')[0]}</span>
                        <span className="lastname">{driver.name?.split(' ').slice(1).join(' ')}</span>
                      </h3>
                      <p className="driver-nationality">{driver.nationality}</p>
                      <div className="driver-stats-grid">
                        <div className="stat-box-small">
                          <div className="stat-value-small">{driver.points}</div>
                          <div className="stat-label-small">Points</div>
                        </div>
                        <div className="stat-box-small">
                          <div className="stat-value-small">{driver.wins}</div>
                          <div className="stat-label-small">Wins</div>
                        </div>
                        <div className="stat-box-small">
                          <div className="stat-value-small">{driver.podiums}</div>
                          <div className="stat-label-small">Podiums</div>
                        </div>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            )}
            <div className="red-stripe-divider"></div>
          </>
        )}

        {/* Statistics Tab */}
        {activeTab === 'statistics' && (
          <>
            <h2 className="section-title">STATISTICS:   </h2>
            <div className="statistics-section">
              <div className="season-stats-column">
                <h3 className="subsection-title">2025 SEASON</h3>
                <div className="stats-grid-two-col">
                  <div className="stat-row">
                    <span className="stat-row-label">Season Points</span>
                    <span className="stat-row-value">{team.points}</span>
                  </div>
                  <div className="stat-row">
                    <span className="stat-row-label">Grand Prix Wins</span>
                    <span className="stat-row-value">{team.wins}</span>
                  </div>
                  <div className="stat-row">
                    <span className="stat-row-label">Pole Positions</span>
                    <span className="stat-row-value">{team.poles}</span>
                  </div>
                  <div className="stat-row">
                    <span className="stat-row-label">Championships</span>
                    <span className="stat-row-value">{team.championships}</span>
                  </div>
                </div>
              </div>

              <div className="team-summary-sidebar">
                <h3 className="subsection-title">TEAM SUMMARY</h3>
                <div className="stat-row">
                  <span className="stat-row-label">Team Base</span>
                  <span className="stat-row-value">{team.base}</span>
                </div>
              </div>
            </div>
            <div className="red-stripe-divider"></div>
          </>
        )}

        {/* Profile Tab */}
        {activeTab === 'profile' && (
          <>
            <h2 className="section-title">TEAM PROFILE</h2>
            <div className="profile-grid">
              <div className="profile-card">
                <h3>Team Information</h3>
                <div className="profile-details">
                  <div className="detail-row">
                    <span className="detail-label">Full Team Name</span>
                    <span className="detail-value">{team.fullName || team.name}</span>
                  </div>
                  <div className="detail-row">
                    <span className="detail-label">Base</span>
                    <span className="detail-value">{team.base}</span>
                  </div>
                  <div className="detail-row">
                    <span className="detail-label">World Championships</span>
                    <span className="detail-value">{team.championships}</span>
                  </div>
                </div>
              </div>

              <div className="profile-card">
                <h3>Team History</h3>
                <p className="history-text">
                  Since entering the sport in {team.founded}, {team.name} has built a legacy of innovation and competition. 
                  With {team.championships} constructors' championships and countless victories, the team continues to be a 
                  formidable force in Formula 1 racing.
                </p>
              </div>
            </div>
          </>
        )}

        {/* Team Statistics Section - Added */}
        <div className="team-statistics">
          <h2 className="text-xl font-semibold mb-4 text-neutral-900 dark:text-neutral-100">Team Statistics</h2>
          <div className="grid grid-cols-2 gap-4">
            <div className="stat-item">
              <span className="stat-label">Championships:</span>
              <span className="stat-value">{team.championships}</span>
            </div>
            <div className="stat-item">
              <span className="stat-label">Wins:</span>
              <span className="stat-value">{team.wins}</span>
            </div>
            <div className="stat-item">
              <span className="stat-label">Poles:</span>
              <span className="stat-value">{team.poles}</span>
            </div>
            <div className="stat-item">
              <span className="stat-label">Points:</span>
              <span className="stat-value">{team.points}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default TeamPage;