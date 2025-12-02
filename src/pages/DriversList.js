// src/pages/DriversList.js - F1 Official Style with Team Colors
import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../services/api';

function DriversList() {
  const [drivers, setDrivers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.getDrivers().then(data => {
      setDrivers(data.sort((a, b) => b.points - a.points));
      setLoading(false);
    });
  }, []);

  // Team color mapping (F1 official colors)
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
    return teamColors[teamName] || { 
      primary: '#666666', 
      secondary: '#888888', 
      gradient: 'linear-gradient(135deg, #666666 0%, #888888 100%)' 
    };
  };

  if (loading) return <div className="flex items-center justify-center min-h-[400px] text-neutral-500">Loading drivers...</div>;

  return (
    <div className="py-8">
      <div className="max-w-7xl mx-auto px-5">
        <div className="py-8 border-b border-neutral-200 dark:border-neutral-800 mb-6">
          <h1 className="text-3xl md:text-4xl font-bold tracking-tight">2025 F1 Drivers</h1>
          <p className="text-neutral-500 mt-2">All 20 drivers competing this season</p>
        </div>

        <div className="grid gap-6 mt-8 grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
          {drivers.map(driver => {
            const teamColor = getTeamColor(driver.team);
            
            return (
              <Link 
                to={`/driver/${driver.id}`} 
                key={driver.id} 
                className="block"
              >
                <div 
                  className="relative h-96 rounded-xl overflow-hidden cursor-pointer transition-transform duration-200 ease-out shadow-md hover:shadow-lg border border-neutral-200 dark:border-neutral-800 hover:-translate-y-1"
                  style={{
                    '--team-color': teamColor.primary,
                    '--team-color-light': teamColor.secondary
                  }}
                >
                  {/* Diagonal Stripe Background Pattern */}
                  <div className="absolute inset-0" style={{ background: teamColor.gradient }} />
                  <div className="absolute inset-0 opacity-30" style={{ backgroundImage: 'repeating-linear-gradient(45deg, transparent, transparent 20px, rgba(0,0,0,0.1) 20px, rgba(0,0,0,0.1) 40px)' }} />

                  {/* Driver Photo */}
                  <div className="absolute inset-0 flex items-center justify-center z-[1] overflow-hidden">
                    <img 
                      src={driver.photoUrl} 
                      alt={driver.name}
                      className="w-full h-full object-cover object-top transition-transform duration-200 ease-out group-hover:scale-105"
                      loading="lazy"
                    />
                  </div>

                  {/* Driver Info Overlay */}
                  <div className="absolute top-4 left-4 z-[2] drop-shadow-[0_2px_8px_rgba(0,0,0,0.5)] text-white">
                    <div className="text-2xl font-bold leading-none mb-2">#{driver.number}</div>
                    <h3 className="uppercase leading-tight">
                      <span className="block font-normal text-sm opacity-90">{driver.name.split(' ')[0]}</span>
                      <span className="block text-xl font-bold tracking-tight">{driver.name.split(' ').slice(1).join(' ')}</span>
                    </h3>
                    <div className="text-xs uppercase tracking-wide mt-1 opacity-95">{driver.team}</div>
                  </div>

                  {/* Stats Bar at Bottom */}
                  <div className="absolute bottom-0 left-0 right-0 z-[2] bg-black/80 backdrop-blur px-4 py-3 flex items-center justify-around border-t border-white/20">
                    <div className="flex flex-col items-center gap-1">
                      <span className="text-lg font-bold text-white leading-none">{driver.points}</span>
                      <span className="text-[10px] font-semibold uppercase tracking-wide text-neutral-200/70">PTS</span>
                    </div>
                    <div className="w-px h-7 bg-white/30" />
                    <div className="flex flex-col items-center gap-1">
                      <span className="text-lg font-bold text-white leading-none">{driver.wins}</span>
                      <span className="text-[10px] font-semibold uppercase tracking-wide text-neutral-200/70">WINS</span>
                    </div>
                    <div className="w-px h-7 bg-white/30" />
                    <div className="flex flex-col items-center gap-1">
                      <span className="text-lg font-bold text-white leading-none">{driver.podiums}</span>
                      <span className="text-[10px] font-semibold uppercase tracking-wide text-neutral-200/70">PODIUMS</span>
                    </div>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export default DriversList;