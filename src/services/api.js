const API_BASE_URL = 'http://localhost:8080/api';

async function safeFetch(url) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Request failed: ${res.status} ${res.statusText}`);
  return res.json();
}

export const api = {
  // Races
  getRaces: async () => {
    return safeFetch(`${API_BASE_URL}/races`);
  },

  getRaceById: async (id) => {
    return safeFetch(`${API_BASE_URL}/races/${id}`);
  },

  // Drivers
  getDrivers: async () => {
    return safeFetch(`${API_BASE_URL}/drivers`);
  },

  getDriverById: async (id) => {
    return safeFetch(`${API_BASE_URL}/drivers/${id}`);
  },

  // Teams
  getTeams: async () => {
    return safeFetch(`${API_BASE_URL}/teams`);
  },

  getTeamById: async (id) => {
    return safeFetch(`${API_BASE_URL}/teams/${id}`);
  }
};
