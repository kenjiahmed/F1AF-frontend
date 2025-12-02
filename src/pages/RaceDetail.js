// src/pages/RaceDetail.js - Complete with Working Circuit Images
import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { api } from '../services/api';
import Card from '../components/Card';

function RaceDetail() {
  const { id } = useParams();
  const [race, setRace] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.getRaceById(id).then(data => {
      setRace(data);
      setLoading(false);
    });
  }, [id]);


  // Country flags mapping for backgrounds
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

  // Helpers: parse European/ISO date and status by end-of-day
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

  const isRaceCompleted = (r) => {
    const t = parseRaceDate(r?.date);
    if (!Number.isFinite(t)) return false;
    const d = new Date(t);
    const endOfDay = new Date(d.getFullYear(), d.getMonth(), d.getDate(), 23, 59, 59, 999).getTime();
    return Date.now() > endOfDay;
  };

  // Real background photo (public/tracks-real) with fallback
  const trackPhoto = () => {
    const base = '/tracks-real';
    const slug = (s = '') => (s || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
    const candidates = [race?.circuit, race?.name, race?.country].filter(Boolean).map(slug);
    const files = candidates.flatMap((c) => [`${base}/${c}.jpg`, `${base}/${c}.jpeg`, `${base}/${c}.png`, `${base}/${c}.webp`]);
    return { files, fallback: `https://source.unsplash.com/1400x900/?${encodeURIComponent(`${race?.circuit || ''} ${race?.country || ''} formula 1`)}` };
  };

  // Circuit layout image from public/tracks
  const circuitImage = () => {
    const circuitImages = {
      'Bahrain Grand Prix': '/tracks/bahrain.png',
      'Saudi Arabian Grand Prix': '/tracks/jeddah.png',
      'Australian Grand Prix': '/tracks/melbourne.png',
      'Japanese Grand Prix': '/tracks/suzuka.png',
      'Chinese Grand Prix': '/tracks/shanghai.png',
      'Miami Grand Prix': '/tracks/miami.png',
      'Emilia Romagna Grand Prix': '/tracks/imola.png',
      'Monaco Grand Prix': '/tracks/monaco.png',
      'Spanish Grand Prix': '/tracks/barcelona.png',
      'Canadian Grand Prix': '/tracks/montreal.png',
      'Austrian Grand Prix': '/tracks/spielberg.png',
      'British Grand Prix': '/tracks/silverstone.png',
      'Belgian Grand Prix': '/tracks/spa.png',
      'Hungarian Grand Prix': '/tracks/hungaroring.png',
      'Dutch Grand Prix': '/tracks/zandvoort.png',
      'Italian Grand Prix': '/tracks/monza.png',
      'Azerbaijan Grand Prix': '/tracks/baku.png',
      'Singapore Grand Prix': '/tracks/singapore.png',
      'United States Grand Prix': '/tracks/cota.png',
      'Mexico City Grand Prix': '/tracks/mexico.png',
      'São Paulo Grand Prix': '/tracks/interlagos.png',
      'Las Vegas Grand Prix': '/tracks/vegas.png',
      'Qatar Grand Prix': '/tracks/lusail.png',
      'Abu Dhabi Grand Prix': '/tracks/abudhabi.png'
    };
    if (race?.name && circuitImages[race.name]) return circuitImages[race.name];
    const set = new Set([
      'abudhabi','bahrain','baku','barcelona','cota','hungaroring','imola','interlagos','jeddah','lusail','melbourne','mexico','miami','monaco','montreal','monza','shanghai','silverstone','singapore','spa','spielberg','suzuka','vegas','zandvoort'
    ]);
    const slug = (s = '') => (s || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
    const candidates = [race?.circuit, race?.name, race?.country].filter(Boolean).map(slug);
    for (const c of candidates) {
      const key = c.replace(/-grand-prix|grand-prix|gp/g, '').replace(/-circuit|circuit/g, '').replace(/-international|international/g, '').replace(/-autodrome|autodrome/g, '').replace(/-autodromo|autodromo/g, '').replace(/-cittadino|cittadino/g, '').replace(/-street|street/g, '').replace(/-track|track/g, '').replace(/-circuito|circuito/g, '').replace(/-di|di/g, '').replace(/-de|de/g, '').replace(/-do|do/g, '').replace(/-da|da/g, '').replace(/-the|the/g, '').replace(/-and|and/g, '').replace(/-international/g, '').replace(/--+/g, '-');
      const parts = [key, key.split('-')[0]];
      for (const p of parts) {
        if (set.has(p)) return `/tracks/${p}.png`;
      }
    }
    return null;
  };

  if (loading) return <div className="loading">Loading race details...</div>;
  if (!race) return <div className="loading">Race not found</div>;

  // no explicit track layout mapping; using real photo background instead

  return (
    <div className="container" style={{paddingBottom: '60px'}}>
      {/* Hero Section: real background + country flag + circuit layout */}
      <div style={{
        position: 'relative',
        height: '480px',
        marginBottom: '40px',
        borderRadius: '16px',
        overflow: 'hidden',
        border: '1px solid var(--color-border)'
      }}>
        {(() => {
          const { files, fallback } = trackPhoto();
          let idx = 0;
          return (
            <img
              src={files[0]}
              alt={race.name}
              style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'center', opacity: 0.35, zIndex: 0 }}
              onError={(e) => {
                idx += 1;
                if (idx < files.length) e.currentTarget.src = files[idx];
                else e.currentTarget.src = fallback;
              }}
              loading="lazy"
            />
          );
        })()}

        {/* Country Flag overlay */}
        <div style={{
          position: 'absolute',
          inset: 0,
          backgroundImage: `url(https://flagcdn.com/w1280/${countryFlags[race.country]}.png)`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          opacity: 0.14,
          zIndex: 1
        }} />

        {/* Dark Overlay */}
        <div style={{
          position: 'absolute',
          top: 0,
          left: 0,
          width: '100%',
          height: '100%',
          background: 'linear-gradient(135deg, rgba(0,0,0,0.6) 0%, rgba(0,0,0,0.3) 100%)',
          zIndex: 2
        }} />

        {/* Content */}
        <div style={{
          position: 'relative',
          zIndex: 4,
          padding: '40px',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center'
        }}>
          {/* Status Badge */}
          <div style={{
            display: 'inline-block',
            padding: '8px 20px',
            borderRadius: '24px',
            fontSize: '14px',
            fontWeight: '700',
            textTransform: 'uppercase',
            letterSpacing: '1px',
            backgroundColor: isRaceCompleted(race) ? '#ff4444' : '#00cc66',
            color: 'white',
            marginBottom: '20px',
            alignSelf: 'flex-start',
            boxShadow: '0 4px 12px rgba(0,0,0,0.3)'
          }}>
            {isRaceCompleted(race) ? '✓ Completed' : '◉ Upcoming'}
          </div>

          <h1 style={{
            fontSize: '48px',
            fontWeight: '700',
            color: 'white',
            marginBottom: '12px',
            textShadow: '2px 2px 8px rgba(0,0,0,0.5)'
          }}>
            {race.name}
          </h1>

          <p style={{
            fontSize: '24px',
            color: 'rgba(255,255,255,0.9)',
            marginBottom: '8px',
            textShadow: '1px 1px 4px rgba(0,0,0,0.5)'
          }}>
            📍 {race.circuit}
          </p>

          <p style={{
            fontSize: '20px',
            color: 'rgba(255,255,255,0.8)',
            textShadow: '1px 1px 4px rgba(0,0,0,0.5)'
          }}>
            🌍 {race.country}
          </p>
        </div>

        {/* Circuit Track Layout panel */}
        {circuitImage() && (
          <div style={{
            position: 'absolute',
            right: '40px',
            top: '50%',
            transform: 'translateY(-50%)',
            width: '340px',
            height: '340px',
            zIndex: 3,
            background: 'rgba(255,255,255,0.08)',
            borderRadius: '16px',
            padding: '16px',
            border: '2px solid rgba(255,255,255,0.2)',
            backdropFilter: 'blur(4px)'
          }}>
            <div style={{
              fontSize: '12px',
              color: 'rgba(255,255,255,0.7)',
              fontWeight: '600',
              textTransform: 'uppercase',
              letterSpacing: '1px',
              marginBottom: '12px'
            }}>
              Circuit layout
            </div>
            <img
              src={circuitImage()}
              alt={`${race.circuit} layout`}
              style={{ width: '100%', height: 'calc(100% - 32px)', objectFit: 'contain', filter: 'brightness(1.1) contrast(1.05)' }}
              onError={(e) => { e.currentTarget.style.display = 'none'; }}
            />
          </div>
        )}
      </div>

      {/* Race Information Grid */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
        gap: '24px',
        marginBottom: '40px'
      }}>
        {/* Date & Time Card */}
        <Card style={{background: 'var(--color-bg-1)'}}>
          <h3 style={{marginBottom: '16px', fontSize: '18px', fontWeight: '600'}}>
            📅 Race Schedule
          </h3>
          <div style={{marginBottom: '12px'}}>
            <div style={{fontSize: '14px', color: 'var(--color-text-secondary)', marginBottom: '4px'}}>
              Date
            </div>
            <div style={{fontSize: '20px', fontWeight: '600'}}>
              {(() => {
                const t = parseRaceDate(race.date);
                return Number.isFinite(t)
                  ? new Date(t).toLocaleDateString('en-GB', { weekday: 'long', day: '2-digit', month: 'long', year: 'numeric' })
                  : String(race.date || '');
              })()}
            </div>
          </div>
          <div>
            <div style={{fontSize: '14px', color: 'var(--color-text-secondary)', marginBottom: '4px'}}>
              Race Start Time
            </div>
            <div style={{fontSize: '20px', fontWeight: '600'}}>
              {race.time} ({race.timezone})
            </div>
          </div>
        </Card>

        {/* Race Stats Card */}
        <Card style={{background: 'var(--color-bg-3)'}}>
          <h3 style={{marginBottom: '16px', fontSize: '18px', fontWeight: '600'}}>
            🏁 Race Statistics
          </h3>
          <div style={{display: 'flex', flexDirection: 'column', gap: '12px'}}>
            <div style={{display: 'flex', justifyContent: 'space-between'}}>
              <span style={{color: 'var(--color-text-secondary)'}}>Laps:</span>
              <span style={{fontWeight: '600', fontSize: '18px'}}>{race.laps}</span>
            </div>
            <div style={{display: 'flex', justifyContent: 'space-between'}}>
              <span style={{color: 'var(--color-text-secondary)'}}>Distance:</span>
              <span style={{fontWeight: '600', fontSize: '18px'}}>{race.distance} km</span>
            </div>
            <div style={{display: 'flex', justifyContent: 'space-between'}}>
              <span style={{color: 'var(--color-text-secondary)'}}>Status:</span>
              <span style={{ fontWeight: '600', fontSize: '16px', color: isRaceCompleted(race) ? '#ff4444' : '#00cc66' }}>
                {isRaceCompleted(race) ? 'COMPLETED' : 'UPCOMING'}
              </span>
            </div>
          </div>
        </Card>

        {/* Winner Card (only when completed) */}
        {isRaceCompleted(race) && race.winner && (
          <Card style={{background: 'var(--color-bg-2)'}}>
            <h3 style={{marginBottom: '16px', fontSize: '18px', fontWeight: '600'}}>
              🏆 Race Winner
            </h3>
            <div style={{
              fontSize: '28px',
              fontWeight: '700',
              color: 'var(--color-primary)',
              textAlign: 'center',
              padding: '20px 0'
            }}>
              {race.winner}
            </div>
          </Card>
        )}
      </div>

      {/* Weekend Schedule */}
      <Card>
        <h3 style={{marginBottom: '24px', fontSize: '24px', fontWeight: '600'}}>
          📋 Weekend Schedule (UTC)
        </h3>
        <div style={{display: 'grid', gap: '16px'}}>
          {[
            {session: 'Free Practice 1', day: 'Friday', time: '10:00'},
            {session: 'Free Practice 2', day: 'Friday', time: '14:00'},
            {session: 'Free Practice 3', day: 'Saturday', time: '10:00'},
            {session: 'Qualifying', day: 'Saturday', time: '14:00'},
            {session: 'Race', day: 'Sunday', time: race.time}
          ].map((item, idx) => (
            <div key={idx} style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              padding: '16px',
              background: 'var(--color-secondary)',
              borderRadius: '8px',
              borderLeft: item.session === 'Race' ? '4px solid var(--color-primary)' : 'none'
            }}>
              <div>
                <div style={{fontWeight: '600', fontSize: '16px', marginBottom: '4px'}}>
                  {item.session}
                </div>
                <div style={{color: 'var(--color-text-secondary)', fontSize: '14px'}}>
                  {item.day}
                </div>
              </div>
              <div style={{
                fontSize: '20px',
                fontWeight: '600',
                color: item.session === 'Race' ? 'var(--color-primary)' : 'inherit'
              }}>
                {item.time}
              </div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}

export default RaceDetail;
