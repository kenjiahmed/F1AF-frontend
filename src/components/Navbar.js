// src/components/Navbar.js - F1 Official with Red Theme & Full Logo
import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { setTheme, toggleTheme as toggleThemeUtil } from '../theme';

function Navbar() {
  const [isDarkMode, setIsDarkMode] = useState(() => {
    // initialize from current html class if present
    return document.documentElement.classList.contains('dark');
  });

  useEffect(() => {
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    setTheme(prefersDark ? 'dark' : 'light');
    setIsDarkMode(prefersDark);
  }, []);

  const toggleTheme = () => {
    toggleThemeUtil();
    setIsDarkMode((prev) => !prev);
  };

  return (
    <nav className="sticky top-0 z-[1000]">
      {/* Background: dark gradient bar with diagonal chevron stripes */}
      <div className="relative">
        <div className="absolute inset-0 pointer-events-none" aria-hidden>
          {/* Gradient base */}
          <div className="absolute inset-0 bg-[linear-gradient(180deg,#0a0c12_0%,#10131a_55%,#131822_100%)]" />
          {/* Subtle top highlight */}
          <div className="absolute top-0 left-0 right-0 h-px bg-white/10" />
          {/* Chevron stripe groups (layered for stronger definition) */}
          <div className="absolute inset-0 opacity-[0.14] mix-blend-overlay bg-[repeating-linear-gradient(-28deg,rgba(255,255,255,0.09)_0_14px,transparent_14px_64px)]" />
          <div className="absolute inset-0 opacity-[0.10] mix-blend-overlay bg-[repeating-linear-gradient(-28deg,transparent_0_40px,rgba(0,0,0,0.35)_40px_56px,transparent_56px_112px)]" />
          {/* Bottom border line */}
          <div className="absolute bottom-0 left-0 right-0 h-[1px] bg-white/10" />
        </div>

        <div className="relative max-w-[1400px] mx-auto flex justify-between items-center px-6 md:px-10 h-[60px]">
        {/* Official Formula 1 logo */}
        <Link to="/" className="flex items-center transition-transform duration-200 ease-out hover:scale-105 focus:outline-none focus:ring-2 focus:ring-red-600/40 rounded-sm">
          <img
            src="https://upload.wikimedia.org/wikipedia/commons/3/33/F1.svg"
            alt="Formula 1"
            className="h-7 md:h-8 w-auto"
            loading="eager"
          />
        </Link>

        {/* Navigation Links */}
        <div className="flex items-center gap-7 md:gap-10 font-semibold uppercase tracking-tight text-white">
          <Link to="/races" className="group relative py-2 text-[13px] md:text-[14px] tracking-[0.02em] text-white/90 hover:text-white transition">
            <span>Schedule</span>
            <span className="inline-block align-middle ml-1 text-white/70 group-hover:text-white">▾</span>
            <span className="absolute left-0 -bottom-[1px] h-[2px] w-0 bg-red-600 group-hover:w-full transition-all" />
          </Link>
          <Link to="/standings" className="group relative py-2 text-[13px] md:text-[14px] tracking-[0.02em] text-white/90 hover:text-white transition">
            <span>Standings</span>
            <span className="inline-block align-middle ml-1 text-white/70 group-hover:text-white">▾</span>
            <span className="absolute left-0 -bottom-[1px] h-[2px] w-0 bg-red-600 group-hover:w-full transition-all" />
          </Link>
          <Link to="/drivers" className="group relative py-2 text-[13px] md:text-[14px] tracking-[0.02em] text-white/90 hover:text-white transition">
            <span>Drivers</span>
            <span className="inline-block align-middle ml-1 text-white/70 group-hover:text-white">▾</span>
            <span className="absolute left-0 -bottom-[1px] h-[2px] w-0 bg-red-600 group-hover:w-full transition-all" />
          </Link>
          <Link to="/teams" className="group relative py-2 text-[13px] md:text-[14px] tracking-[0.02em] text-white/90 hover:text-white transition">
            <span>Teams</span>
            <span className="inline-block align-middle ml-1 text-white/70 group-hover:text-white">▾</span>
            <span className="absolute left-0 -bottom-[1px] h-[2px] w-0 bg-red-600 group-hover:w-full transition-all" />
          </Link>
          
          {/* Theme Toggle Button */}
          <button 
            onClick={toggleTheme} 
            className="inline-flex items-center justify-center p-2 rounded-md text-white/80 hover:bg-white/10 hover:text-white focus:outline-none focus:ring-2 focus:ring-white/30 transition"
            aria-label="Toggle theme"
          >
            {isDarkMode ? (
              <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M10 2V4M10 16V18M4 10H2M18 10H16M15.07 4.93L13.66 6.34M6.34 13.66L4.93 15.07M15.07 15.07L13.66 13.66M6.34 6.34L4.93 4.93" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
                <circle cx="10" cy="10" r="3" stroke="currentColor" strokeWidth="2"/>
              </svg>
            ) : (
              <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M17 10.43C16.9 14.72 13.26 18.18 8.97 18C4.68 17.82 1.18 14.18 1 9.89C0.82 5.6 4.09 2 8.38 2C8.65 2 8.92 2.01 9.19 2.04C5.95 3.43 4 6.58 4 10C4 14.42 7.58 18 12 18C14.95 18 17.5 16.26 18.69 13.73C18.23 12.15 17.68 11.21 17 10.43Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            )}
          </button>
        </div>
      </div>
    </div>
    </nav>
  );
}

export default Navbar;