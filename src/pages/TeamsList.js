import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../services/api';

const TEAM_COLORS = {
  'McLaren': { gradient: 'linear-gradient(90deg,#D76400 0%,#FF8000 45%,#FF9C3A 100%)' },
  'Mercedes': { gradient: 'linear-gradient(90deg,#008B7E 0%,#00B9A7 45%,#34E6D6 100%)' },
  'Ferrari': { gradient: 'linear-gradient(90deg,#990000 0%,#DC0000 45%,#FF4747 100%)' },
  'Red Bull Racing': { gradient: 'linear-gradient(90deg,#0A0A34 0%,#0D158C 45%,#3B5BFF 100%)' },
  'Williams': { gradient: 'linear-gradient(90deg,#002C7C 0%,#0047C9 45%,#2B78FF 100%)' },
  'Racing Bulls': { gradient: 'linear-gradient(90deg,#0A0A34 0%,#0D158C 45%,#3B5BFF 100%)' },
  'Kick Sauber': { gradient: 'linear-gradient(90deg,#047A04 0%,#00B800 45%,#45FF45 100%)' },
  'Aston Martin': { gradient: 'linear-gradient(90deg,#003E38 0%,#006F62 45%,#00B89A 100%)' },
  'Alpine': { gradient: 'linear-gradient(90deg,#004A85 0%,#0076D4 45%,#36A7FF 100%)' },
  'Haas': { gradient: 'linear-gradient(90deg,#1A1A1A 0%,#303030 45%,#505050 100%)' }
};

const slug = s => (s || '').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/(^-|-$)/g,'');

const CAR_MAP = {}; // optional overrides like { RB: '/cars/racing-bulls.png' }

const carSrc = (team) => {
  const name = team?.name || '';
  return CAR_MAP[name] || `/cars/${slug(name)}.png`;
};

export default function TeamsList() {
  const [teams, setTeams] = useState([]);
  const [drivers, setDrivers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([api.getTeams(), api.getDrivers()])
      .then(([t, d]) => {
        setTeams(Array.isArray(t) ? t : []);
        setDrivers(Array.isArray(d) ? d : []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  const teamDrivers = (teamId) => drivers.filter(d => d?.teamId === teamId).slice(0, 2);

  if (loading) return <div className="max-w-7xl mx-auto px-5 py-16 text-neutral-500">Loading teams…</div>;

  return (
    <div className="py-8">
      <div className="max-w-7xl mx-auto px-5">
        <header className="mb-6">
          <h1 className="text-[34px] font-black tracking-tight uppercase">F1 TEAMS 2025</h1>
          <p className="text-neutral-500 mt-2">Find the current Formula 1 teams for the 2025 season</p>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {teams.map(team => {
            const color = TEAM_COLORS[team?.name] || { gradient:'linear-gradient(90deg,#444 0%,#777 100%)' };
            const tDrivers = teamDrivers(team.id);

            return (
              <Link to={`/team/${team.id}`} key={team.id} className="relative block h-[228px] rounded-[14px] overflow-hidden border border-neutral-200 dark:border-neutral-800 shadow-sm hover:shadow-lg transition-transform duration-200 ease-out hover:-translate-y-1">
                {/* Background */}
                <div className="absolute inset-0" style={{ background: color.gradient }} />
                <div className="absolute inset-0 opacity-45 mix-blend-multiply" style={{ backgroundImage: 'radial-gradient(circle at 20% 40%, rgba(0,0,0,.10) 1px, transparent 1px), radial-gradient(circle at 60% 60%, rgba(0,0,0,.06) 1px, transparent 1px)', backgroundSize: '6px 6px, 8px 8px' }} />

                {/* Header strip: name + chips + logo */}
                <div className="relative z-[2] flex items-center justify-between px-7 py-6">
                  <div className="flex flex-col gap-2 pl-1">
                    <h3 className="text-white text-[26px] font-black drop-shadow">{team.name}</h3>
                    <div className="flex gap-3 flex-wrap">
                      {tDrivers.map(drv => (
                        <div className="inline-flex items-center gap-2 px-2.5 py-1.5 rounded-full bg-black/25 border border-white/20 text-white backdrop-blur-sm" key={drv.id}>
                          <span className="w-2 h-2 rounded-full bg-yellow-300 ring-2 ring-black/20" />
                          <span className="text-sm">
                            {drv.name.split(' ')[0]} <b className="uppercase font-extrabold">{drv.name.split(' ').slice(1).join(' ')}</b>
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {team.logoUrl && (
                    <img className="w-11 h-11 p-2 rounded-full bg-white object-contain shadow-lg mr-1.5" src={team.logoUrl} alt={`${team.name} logo`} loading="lazy" />
                  )}
                </div>

                {/* Centered car/photo */}
                <div className="absolute inset-0 flex items-center justify-center px-14 z-[1] pointer-events-none">
                  <img
                    className="w-[clamp(520px,62%,880px)] max-h-[62%] h-auto object-cover rounded-xl bg-black/10 shadow-[0_18px_28px_rgba(0,0,0,.35)] translate-y-1 transition-shadow transition-transform duration-200 ease-out"
                    src={carSrc(team)}
                    onError={(e)=>{ e.currentTarget.src = team.logoUrl; e.currentTarget.classList.add('logo-fallback'); }}
                    alt={`${team.name} car`}
                    loading="lazy"
                  />
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
}