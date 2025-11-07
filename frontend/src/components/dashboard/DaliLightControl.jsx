import React, { useState, useEffect } from 'react';
import * as lightingService from '../../services/lightingService.js';

export default function DaliLightControl() {
  const [lights, setLights] = useState([]);
  const [statistics, setStatistics] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
    const interval = setInterval(loadData, 3000);
    return () => clearInterval(interval);
  }, []);

  const loadData = async () => {
    try {
      const lightsData = await lightingService.getAllLights();
      const statsData = await lightingService.getStatistics();
      setLights(lightsData);
      setStatistics(statsData);
      setLoading(false);
    } catch (err) {
      console.error('Erreur DALI:', err);
      setLoading(false);
    }
  };

  const handleBrightnessChange = async (id, brightness) => {
    try {
      await lightingService.updateLight(id, { brightness: parseInt(brightness) });
      await loadData();
    } catch (err) {
      console.error('Erreur:', err);
    }
  };

  const applyScene = async (sceneName) => {
    try {
      await lightingService.applyScene(sceneName);
      await loadData();
    } catch (err) {
      console.error('Erreur:', err);
    }
  };

  if (loading) {
    return <div style={{ textAlign: 'center', padding: '40px' }}>⏳ Chargement DALI...</div>;
  }

  return (
    <div style={{ background: 'var(--surface)', borderRadius: '12px', padding: '24px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '24px' }}>
        <h2 style={{ margin: 0 }}>🏭 Contrôle DALI</h2>
        <button onClick={loadData} style={{ padding: '10px 20px', cursor: 'pointer', borderRadius: '6px', border: 'none', background: 'var(--primary)', color: 'white' }}>
          🔄 Actualiser
        </button>
      </div>

      {statistics && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '16px', marginBottom: '24px' }}>
          <div style={{ background: 'white', padding: '20px', borderRadius: '8px', textAlign: 'center' }}>
            <div style={{ fontSize: '28px', fontWeight: 'bold', color: 'var(--primary)' }}>
              {statistics.activeDevices}/{statistics.totalDevices}
            </div>
            <div style={{ fontSize: '12px', color: '#666', marginTop: '8px' }}>Luminaires Actifs</div>
          </div>
          <div style={{ background: 'white', padding: '20px', borderRadius: '8px', textAlign: 'center' }}>
            <div style={{ fontSize: '28px', fontWeight: 'bold', color: '#f39c12' }}>
              {statistics.totalPower}W
            </div>
            <div style={{ fontSize: '12px', color: '#666', marginTop: '8px' }}>Consommation</div>
          </div>
          <div style={{ background: 'white', padding: '20px', borderRadius: '8px', textAlign: 'center' }}>
            <div style={{ fontSize: '28px', fontWeight: 'bold', color: '#2ecc71' }}>
              {statistics.avgBrightness}%
            </div>
            <div style={{ fontSize: '12px', color: '#666', marginTop: '8px' }}>Luminosité Moy.</div>
          </div>
        </div>
      )}

      <div style={{ background: 'white', padding: '20px', borderRadius: '8px', marginBottom: '24px' }}>
        <h3 style={{ marginTop: 0 }}>Scènes Prédéfinies</h3>
        <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
          <button onClick={() => applyScene('production')} style={{ padding: '12px 20px', background: '#2ecc71', color: 'white', border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: '600' }}>
            🏭 Production
          </button>
          <button onClick={() => applyScene('maintenance')} style={{ padding: '12px 20px', background: '#f39c12', color: 'white', border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: '600' }}>
            🔧 Maintenance
          </button>
          <button onClick={() => applyScene('economie')} style={{ padding: '12px 20px', background: '#27ae60', color: 'white', border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: '600' }}>
            💚 Économie
          </button>
          <button onClick={() => applyScene('off')} style={{ padding: '12px 20px', background: '#95a5a6', color: 'white', border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: '600' }}>
            ⚫ Éteindre
          </button>
        </div>
      </div>

      <div>
        <h3>Luminaires ({lights.length})</h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: '16px' }}>
          {lights.map(light => (
            <div key={light.id} style={{ 
              background: 'white', 
              padding: '16px', 
              borderRadius: '8px',
              border: light.state === 'on' ? '2px solid #f39c12' : '2px solid #e9ecef',
              boxShadow: light.state === 'on' ? '0 0 15px rgba(243, 156, 18, 0.3)' : 'none'
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px' }}>
                <span style={{ fontWeight: 600, fontSize: '14px' }}>{light.name}</span>
                <span style={{ fontSize: '20px' }}>{light.state === 'on' ? '💡' : '⚫'}</span>
              </div>
              <div style={{ fontSize: '11px', color: '#888', marginBottom: '12px' }}>
                Zone {light.zone} • {light.powerConsumption.toFixed(1)}W
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={light.brightness}
                  onChange={(e) => handleBrightnessChange(light.id, e.target.value)}
                  disabled={light.state === 'off'}
                  style={{ flex: 1, accentColor: '#f39c12' }}
                />
                <span style={{ fontWeight: 600, minWidth: '35px', textAlign: 'right', fontSize: '13px' }}>
                  {light.brightness}%
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
