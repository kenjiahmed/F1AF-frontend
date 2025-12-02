// src/pages/RaceCalendar.js - Fixed Same Size Boxes
import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../services/api';

function RaceCalendar() {
  const [races, setRaces] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.getRaces().then(data => {
      setRaces(data);
      setLoading(false);
    });
  }, []);

  // Map countries to their flag codes (ISO 3166-1 alpha-2)
  const countryFlags = {
    'Bahrain': 'bh',
    'Saudi Arabia': 'sa',
    'Australia': 'au',
    'Japan': 'jp',
    'China': 'cn',
    'USA': 'us',
    'Italy': 'it',
    'Monaco': 'mc',
    'Spain': 'es',
    'Canada': 'ca',
    'Austria': 'at',
    'United Kingdom': 'gb',
    'Belgium': 'be',
    'Hungary': 'hu',
    'Netherlands': 'nl',
    'Azerbaijan': 'az',
    'Singapore': 'sg',
    'Mexico': 'mx',
    'Brazil': 'br',
    'Qatar': 'qa',
    'UAE': 'ae'
  };

  if (loading) return <div className="loading">Loading races...</div>;

  // Parse race date supporting ISO (YYYY-MM-DD) and European (DD/MM/YYYY)
  const parseRaceDate = (value) => {
    if (!value) return NaN;
    if (typeof value === 'string') {
      const iso = Date.parse(value);
      if (!Number.isNaN(iso)) return iso;
      const m = value.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
      if (m) {
        const d = parseInt(m[1], 10);
        const mo = parseInt(m[2], 10) - 1;
        const y = parseInt(m[3], 10);
        return new Date(y, mo, d).getTime();
      }
    }
    const t = Date.parse(value);
    return Number.isNaN(t) ? NaN : t;
  };

  // Determine race status strictly from date (end of race day, local time)
  const isRaceCompleted = (race) => {
    const t = parseRaceDate(race?.date);
    if (!Number.isFinite(t)) return false;
    const d = new Date(t);
    const endOfDay = new Date(d.getFullYear(), d.getMonth(), d.getDate(), 23, 59, 59, 999).getTime();
    return Date.now() > endOfDay;
  };

  // Real track photo location in public/tracks-real. Fallback to Unsplash query
  const trackPhotoSrc = (race) => {
    const base = '/tracks-real';
    const makeSlug = (s = '') => (s || '')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');
    const candidates = [race?.circuit, race?.name, race?.country].filter(Boolean).map(makeSlug);
    const files = candidates.flatMap((c) => [
      `${base}/${c}.jpg`,
      `${base}/${c}.jpeg`,
      `${base}/${c}.png`,
      `${base}/${c}.webp`,
    ]);
    // First candidate will be tried; onError we rotate to next, then Unsplash
    return { files, fallback: `https://source.unsplash.com/1200x800/?${encodeURIComponent(`${race?.circuit || ''} ${race?.country || ''} formula 1`)}` };
  };

  return (
    <div className="container">
      <div className="page-header">
        <h1 className="page-title">2025 Race Calendar</h1>
        <p className="page-subtitle">24 races across the globe</p>
      </div>

      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
        gap: '24px',
        paddingBottom: '40px'
      }}>
        {races.map(race => (
          <Link 
            to={`/race/${race.id}`} 
            key={race.id} 
            style={{textDecoration: 'none', color: 'inherit', height: '100%'}}
          >
            <div style={{
              position: 'relative',
              overflow: 'hidden',
              borderRadius: '12px',
              cursor: 'pointer',
              transition: 'transform 0.2s, box-shadow 0.2s',
              border: '1px solid var(--color-card-border)',
              backgroundColor: 'var(--color-surface)',
              height: '100%',
              minHeight: '280px',
              display: 'flex',
              flexDirection: 'column'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = 'translateY(-4px)';
              e.currentTarget.style.boxShadow = '0 8px 16px rgba(0,0,0,0.15)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = 'translateY(0)';
              e.currentTarget.style.boxShadow = 'none';
            }}>
              
              {/* Venue/City Photo Background (tries local real photo, then Unsplash) */}
              {(() => {
                const { files, fallback } = trackPhotoSrc(race);
                // Render a single img that falls through candidates on error
                let idx = 0;
                return (
                  <img
                    src={files[0]}
                    alt={race.name}
                    style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'center', opacity: 0.22, zIndex: 0 }}
                    onError={(e) => {
                      idx += 1;
                      if (idx < files.length) {
                        e.currentTarget.src = files[idx];
                      } else {
                        e.currentTarget.src = fallback;
                      }
                    }}
                    loading="lazy"
                  />
                );
              })()}

              {/* Status Badge */}
              <div style={{
                position: 'absolute',
                top: '12px',
                right: '12px',
                padding: '6px 14px',
                borderRadius: '20px',
                fontSize: '11px',
                fontWeight: '700',
                textTransform: 'uppercase',
                letterSpacing: '0.5px',
                backgroundColor: isRaceCompleted(race) ? '#ff4444' : '#00cc66',
                color: 'white',
                boxShadow: '0 2px 8px rgba(0,0,0,0.2)',
                zIndex: 2
              }}>
                {isRaceCompleted(race) ? 'completed' : 'upcoming'}
              </div>

              {/* Content */}
              <div style={{
                position: 'relative',
                zIndex: 1,
                padding: '20px',
                display: 'flex',
                flexDirection: 'column',
                flex: 1
              }}>
                {/* Small flag bottom-left overlay */}
                <img
                  src={`https://flagcdn.com/w40/${countryFlags[race.country]}.png`}
                  alt={race.country}
                  style={{
                    position: 'absolute',
                    left: '12px',
                    bottom: '12px',
                    width: '28px',
                    height: 'auto',
                    borderRadius: '4px',
                    boxShadow: '0 2px 6px rgba(0,0,0,0.25)'
                  }}
                />
                <h3 style={{
                  fontSize: '20px',
                  fontWeight: '600',
                  marginBottom: '8px',
                  color: 'var(--color-text)'
                }}>
                  {race.name}
                </h3>
                
                <p style={{
                  color: 'var(--color-text-secondary)',
                  fontSize: '14px',
                  marginBottom: '4px'
                }}>
                  {race.circuit}
                </p>
                
                <p style={{
                  color: 'var(--color-text-secondary)',
                  fontSize: '14px',
                  marginBottom: '16px'
                }}>
                  {race.country}
                </p>

                <p style={{
                  fontWeight: '600',
                  fontSize: '15px',
                  marginBottom: '12px'
                }}>
                  {(() => {
                    const t = parseRaceDate(race.date);
                    return Number.isFinite(t)
                      ? new Date(t).toLocaleDateString('en-GB', { day: '2-digit', month: '2-digit', year: 'numeric' })
                      : String(race.date || '');
                  })()}
                </p>

                {/* Winner for completed races */}
                <div style={{
                  marginTop: 'auto',
                  minHeight: '50px',
                  display: 'flex',
                  alignItems: 'center'
                }}>
                  {isRaceCompleted(race) && race.winner && (
                    <p style={{
                      padding: '8px 12px',
                      backgroundColor: 'rgba(33, 128, 141, 0.15)',
                      borderRadius: '6px',
                      fontSize: '14px',
                      fontWeight: '600',
                      width: '100%'
                    }}>
                      Winner: {race.winner}
                    </p>
                  )}
                </div>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}

export default RaceCalendar;