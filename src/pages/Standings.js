// src/pages/Standings.js — FIXED column alignment + valid table markup
import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import Card from '../components/Card';

function Standings() {
  const [drivers, setDrivers] = useState([]);
  const [teams, setTeams] = useState([]);
  const [activeTab, setActiveTab] = useState('drivers');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([api.getDrivers(), api.getTeams()]).then(([driverData = [], teamData = []]) => {
      setDrivers([...driverData].filter(Boolean).sort((a, b) => (b.points ?? 0) - (a.points ?? 0)));
      setTeams([...teamData].filter(Boolean).sort((a, b) => (b.points ?? 0) - (a.points ?? 0)));
      setLoading(false);
    }).catch(() => setLoading(false));
  }, []);

  // Helper to get team logo URL by team name
  const getTeamLogo = (teamName) => {
    const team = teams.find(t => t?.name === teamName);
    return team?.logoUrl || '';
  };

  // Country flags mapping
  const countryFlags = {
    'Dutch': 'nl',
    'British': 'gb',
    'Monegasque': 'mc',
    'Australian': 'au',
    'Spanish': 'es',
    'French': 'fr',
    'German': 'de',
    'Japanese': 'jp',
    'Canadian': 'ca',
    'Italian': 'it',
    'Thai': 'th',
    'New Zealander': 'nz',
    'Argentine': 'ar',
    'Brazilian': 'br'
  };

  // Podium colors with gradients
  const getPodiumStyle = (position) => {
    switch (position) {
      case 1:
        return {
          background: 'linear-gradient(135deg, rgba(255,215,0,0.18) 0%, rgba(218,165,32,0.10) 100%)',
          boxShadow: 'inset 4px 0 0 #FFD700'
        };
      case 2:
        return {
          background: 'linear-gradient(135deg, rgba(192,192,192,0.18) 0%, rgba(169,169,169,0.10) 100%)',
          boxShadow: 'inset 4px 0 0 #C0C0C0'
        };
      case 3:
        return {
          background: 'linear-gradient(135deg, rgba(205,127,50,0.18) 0%, rgba(184,115,51,0.10) 100%)',
          boxShadow: 'inset 4px 0 0 #CD7F32'
        };
      default:
        return {};
    }
  };

  if (loading) return <div className="loading">Loading standings...</div>;

  return (
    <div className="container">
      <div className="page-header">
        <h1 className="page-title">2025 Championship Standings</h1>
        <p className="page-subtitle">Current season points</p>
      </div>

      <div style={{
        display: 'flex',
        gap: '16px',
        marginBottom: '24px',
        borderBottom: '2px solid var(--color-border)'
      }}>
        <button
          onClick={() => setActiveTab('drivers')}
          style={{
            padding: '12px 24px',
            border: 'none',
            background: 'transparent',
            fontSize: '16px',
            fontWeight: '600',
            cursor: 'pointer',
            borderBottom: activeTab === 'drivers' ? '2px solid var(--color-primary)' : 'none',
            color: activeTab === 'drivers' ? 'var(--color-primary)' : 'var(--color-text)',
            marginBottom: '-2px'
          }}
        >
          Drivers Championship
        </button>
        <button
          onClick={() => setActiveTab('constructors')}
          style={{
            padding: '12px 24px',
            border: 'none',
            background: 'transparent',
            fontSize: '16px',
            fontWeight: '600',
            cursor: 'pointer',
            borderBottom: activeTab === 'constructors' ? '2px solid var(--color-primary)' : 'none',
            color: activeTab === 'constructors' ? 'var(--color-primary)' : 'var(--color-text)',
            marginBottom: '-2px'
          }}
        >
          Constructors Championship
        </button>
      </div>

      {activeTab === 'drivers' ? (
        <Card>
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', tableLayout: 'fixed' }}>
              {/* Column widths to lock header/body alignment */}
              <colgroup>
                <col style={{ width: '70px' }} />
                <col /> {/* Driver */}
                <col style={{ width: '16%' }} /> {/* Nationality */}
                <col style={{ width: '22%' }} /> {/* Team */}
                <col style={{ width: '12%' }} /> {/* Points */}
                <col style={{ width: '10%' }} /> {/* Wins */}
                <col style={{ width: '12%' }} /> {/* Podiums */}
              </colgroup>

              <thead>
                <tr style={{ borderBottom: '2px solid var(--color-border)' }}>
                  <th style={{ padding: '12px 16px', fontWeight: 600, textAlign: 'center' }}>Pos</th>
                  <th style={{ padding: '12px 16px', fontWeight: 600, textAlign: 'left' }}>Driver</th>
                  <th style={{ padding: '12px 16px', fontWeight: 600, textAlign: 'left' }}>Nationality</th>
                  <th style={{ padding: '12px 16px', fontWeight: 600, textAlign: 'left' }}>Team</th>
                  <th style={{ padding: '12px 16px', fontWeight: 600, textAlign: 'right' }}>Points</th>
                  <th style={{ padding: '12px 16px', fontWeight: 600, textAlign: 'right' }}>Wins</th>
                  <th style={{ padding: '12px 16px', fontWeight: 600, textAlign: 'right' }}>Podiums</th>
                </tr>
              </thead>

              <tbody>
                {drivers.map((driver, index) => {
                  const position = index + 1;
                  const isTopThree = position <= 3;
                  const podiumStyle = getPodiumStyle(position);
                  const teamLogo = getTeamLogo(driver.team);

                  return (
                    <tr
                      key={driver.id}
                      style={{
                        borderBottom: '1px solid var(--color-border)',
                        position: 'relative',
                        ...podiumStyle
                      }}
                    >
                      {/* Pos */}
                      <td style={{
                        padding: '20px 16px',
                        fontWeight: 700,
                        fontSize: isTopThree ? '24px' : '18px',
                        textAlign: 'center'
                      }}>
                        {position === 1 ? '🥇' : position === 2 ? '🥈' : position === 3 ? '🥉' : position}
                      </td>

                      {/* Driver */}
                      <td style={{ padding: '16px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '16px', position: 'relative' }}>
                          {isTopThree && (
                            <img
                              src={driver.photoUrl}
                              alt={driver.name}
                              style={{
                                width: '60px',
                                height: '60px',
                                objectFit: 'cover',
                                borderRadius: '8px',
                                border: '2px solid var(--color-border)'
                              }}
                              onError={(e) => { e.currentTarget.style.display = 'none'; }}
                            />
                          )}
                          {/* Subtle flag inside Driver cell (valid placement) */}
                          {countryFlags[driver.nationality] && (
                            <div style={{
                              position: 'absolute',
                              left: isTopThree ? '80px' : '0',
                              top: 0,
                              bottom: 0,
                              width: '200px',
                              backgroundImage: `url(https://flagcdn.com/w320/${countryFlags[driver.nationality]}.png)`,
                              backgroundSize: 'cover',
                              backgroundPosition: 'center',
                              opacity: 0.08,
                              pointerEvents: 'none'
                            }} />
                          )}
                          <span style={{ fontWeight: 600, fontSize: isTopThree ? '18px' : '16px', position: 'relative' }}>
                            {driver.name}
                          </span>
                        </div>
                      </td>

                      {/* Nationality */}
                      <td style={{ padding: '16px', color: 'var(--color-text-secondary)' }}>
                        {driver.nationality}
                      </td>

                      {/* Team (with logo overlay INSIDE the Team cell to keep table valid) */}
                      <td style={{ padding: '16px', position: 'relative' }}>
                        {teamLogo && (
                          <div style={{
                            position: 'absolute',
                            right: '8px',
                            top: '50%',
                            transform: 'translateY(-50%)',
                            width: '120px',
                            height: '70%',
                            backgroundImage: `url(${teamLogo})`,
                            backgroundSize: 'contain',
                            backgroundPosition: 'center right',
                            backgroundRepeat: 'no-repeat',
                            opacity: 0.06,
                            pointerEvents: 'none'
                          }} />
                        )}
                        <span style={{ position: 'relative' }}>{driver.team}</span>
                      </td>

                      {/* Points */}
                      <td style={{ padding: '16px', fontWeight: 700, fontSize: isTopThree ? '20px' : '18px', color: 'var(--color-primary)', textAlign: 'right' }}>
                        {driver.points}
                      </td>

                      {/* Wins */}
                      <td style={{ padding: '16px', textAlign: 'right' }}>
                        {driver.wins}
                      </td>

                      {/* Podiums */}
                      <td style={{ padding: '16px', textAlign: 'right' }}>
                        {driver.podiums}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>
      ) : (
        <Card>
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', tableLayout: 'fixed' }}>
              <colgroup>
                <col style={{ width: '70px' }} />
                <col /> {/* Team */}
                <col style={{ width: '28%' }} /> {/* Base */}
                <col style={{ width: '12%' }} /> {/* Points */}
                <col style={{ width: '10%' }} /> {/* Wins */}
                <col style={{ width: '10%' }} /> {/* Poles */}
              </colgroup>
              <thead>
                <tr style={{ borderBottom: '2px solid var(--color-border)' }}>
                  <th style={{ padding: '12px 16px', fontWeight: 600, textAlign: 'center' }}>Pos</th>
                  <th style={{ padding: '12px 16px', fontWeight: 600, textAlign: 'left' }}>Team</th>
                  <th style={{ padding: '12px 16px', fontWeight: 600, textAlign: 'left' }}>Base</th>
                  <th style={{ padding: '12px 16px', fontWeight: 600, textAlign: 'right' }}>Points</th>
                  <th style={{ padding: '12px 16px', fontWeight: 600, textAlign: 'right' }}>Wins</th>
                  <th style={{ padding: '12px 16px', fontWeight: 600, textAlign: 'right' }}>Poles</th>
                </tr>
              </thead>
              <tbody>
                {teams.map((team, index) => {
                  const position = index + 1;
                  const isTopThree = position <= 3;
                  const podiumStyle = getPodiumStyle(position);

                  return (
                    <tr key={team.id} style={{ borderBottom: '1px solid var(--color-border)', position: 'relative', ...podiumStyle }}>
                      {/* Position */}
                      <td style={{ padding: '20px 16px', fontWeight: 700, fontSize: isTopThree ? '24px' : '18px', textAlign: 'center' }}>
                        {position === 1 ? '🥇' : position === 2 ? '🥈' : position === 3 ? '🥉' : position}
                      </td>

                      {/* Team (with logo overlay inside cell) */}
                      <td style={{ padding: '16px', position: 'relative' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', position: 'relative' }}>
                          <img
                            src={team.logoUrl}
                            alt={team.name}
                            style={{ height: isTopThree ? '40px' : '30px', objectFit: 'contain', position: 'relative', zIndex: 1 }}
                            onError={(e) => { e.currentTarget.style.display = 'none'; }}
                          />
                          <span style={{ fontWeight: 600, fontSize: isTopThree ? '18px' : '16px', position: 'relative', zIndex: 1 }}>
                            {team.name}
                          </span>

                          <div style={{
                            position: 'absolute',
                            right: 0,
                            top: 0,
                            bottom: 0,
                            width: '220px',
                            backgroundImage: `url(${team.logoUrl})`,
                            backgroundSize: 'contain',
                            backgroundPosition: 'center right',
                            backgroundRepeat: 'no-repeat',
                            opacity: 0.06,
                            pointerEvents: 'none'
                          }} />
                        </div>
                      </td>

                      {/* Base */}
                      <td style={{ padding: '16px', color: 'var(--color-text-secondary)' }}>
                        {team.base}
                      </td>

                      {/* Points */}
                      <td style={{ padding: '16px', fontWeight: 700, fontSize: isTopThree ? '20px' : '18px', color: 'var(--color-primary)', textAlign: 'right' }}>
                        {team.points}
                      </td>

                      {/* Wins */}
                      <td style={{ padding: '16px', textAlign: 'right' }}>
                        {team.wins}
                      </td>

                      {/* Poles */}
                      <td style={{ padding: '16px', textAlign: 'right' }}>
                        {team.poles}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>
      )}
    </div>
  );
}

export default Standings;
