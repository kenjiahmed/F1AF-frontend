import React, { useState } from 'react';

function AdminRaceResults() {
  const [formData, setFormData] = useState({
    raceId: '',
    results: ''
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    console.log('Race results submitted:', formData);
    alert('Race results submitted!');
  };

  return (
    <div className="container">
      <h1>Admin: Post Race Results</h1>
      <form onSubmit={handleSubmit} style={{maxWidth: '600px'}}>
        <div style={{marginBottom: '20px'}}>
          <label>Race ID:</label>
          <input 
            type="number" 
            value={formData.raceId}
            onChange={(e) => setFormData({...formData, raceId: e.target.value})}
            style={{width: '100%', padding: '8px'}}
          />
        </div>
        <div style={{marginBottom: '20px'}}>
          <label>Results (JSON):</label>
          <textarea 
            value={formData.results}
            onChange={(e) => setFormData({...formData, results: e.target.value})}
            rows={10}
            style={{width: '100%', padding: '8px'}}
          />
        </div>
        <button type="submit" style={{padding: '10px 20px'}}>Submit Results</button>
      </form>
    </div>
  );
}

export default AdminRaceResults;
