import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';

const OwnerDashboard = () => {
  const [store, setStore] = useState(null);
  const [loading, setLoading] = useState(true);
  const [sort, setSort] = useState({ field: 'date', order: 'DESC' });

  useEffect(() => {
    axios.get('/api/stores/my-store')
      .then(res => setStore(res.data.store))
      .catch(() => toast.error('Failed to load store data'))
      .finally(() => setLoading(false));
  }, []);

  const handleSort = (field) => {
    setSort(prev => ({ field, order: prev.field === field && prev.order === 'ASC' ? 'DESC' : 'ASC' }));
  };

  const sortedRaters = store?.raters ? [...store.raters].sort((a, b) => {
    let va, vb;
    if (sort.field === 'name') { va = a.user.name; vb = b.user.name; }
    else if (sort.field === 'email') { va = a.user.email; vb = b.user.email; }
    else if (sort.field === 'rating') { va = a.rating; vb = b.rating; }
    else { va = new Date(a.date); vb = new Date(b.date); }
    return sort.order === 'ASC' ? (va > vb ? 1 : -1) : (va < vb ? 1 : -1);
  }) : [];

  if (loading) return <div className="loading">Loading your store...</div>;

  if (!store) return (
    <div className="dashboard">
      <div className="no-data" style={{ marginTop: '3rem' }}>
        <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>🏪</div>
        <p>No store is assigned to your account yet.</p>
        <p style={{ marginTop: '0.5rem', color: '#aaa' }}>Please contact an administrator.</p>
      </div>
    </div>
  );

  const SortTh = ({ label, field }) => (
    <th onClick={() => handleSort(field)} style={{ cursor: 'pointer' }}>
      {label} <span className="sort-icon">{sort.field === field ? (sort.order === 'ASC' ? '▲' : '▼') : '⇅'}</span>
    </th>
  );

  return (
    <div className="dashboard">
      <div className="dashboard-header">
        <h1>🏪 Store Owner Dashboard</h1>
        <p>Monitor your store performance and customer ratings</p>
      </div>

      <div className="owner-card">
        <h2>{store.name}</h2>
        <div style={{ color: '#888', marginBottom: '1rem', fontSize: '0.9rem' }}>
          📍 {store.address} &nbsp;|&nbsp; ✉️ {store.email}
        </div>
        <div style={{ display: 'flex', gap: '2rem', alignItems: 'center', flexWrap: 'wrap' }}>
          <div>
            <div style={{ fontSize: '0.85rem', color: '#888', marginBottom: '0.3rem' }}>Average Rating</div>
            {store.averageRating ? (
              <div style={{ display: 'flex', alignItems: 'baseline', gap: '0.5rem' }}>
                <div className="big-rating">{store.averageRating}</div>
                <span className="stars" style={{ fontSize: '1.5rem' }}>
                  {'★'.repeat(Math.round(store.averageRating))}{'☆'.repeat(5 - Math.round(store.averageRating))}
                </span>
              </div>
            ) : (
              <div style={{ fontSize: '1.2rem', color: '#aaa' }}>No ratings yet</div>
            )}
          </div>
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: '2rem', fontWeight: 700, color: '#1a1a2e' }}>{store.ratingCount}</div>
            <div style={{ fontSize: '0.85rem', color: '#888' }}>Total Ratings</div>
          </div>
        </div>
      </div>

      <div className="table-card">
        <div className="table-toolbar">
          <h2>Users Who Rated Your Store</h2>
        </div>
        <table>
          <thead>
            <tr>
              <SortTh label="Name" field="name" />
              <SortTh label="Email" field="email" />
              <SortTh label="Rating" field="rating" />
              <SortTh label="Date" field="date" />
            </tr>
          </thead>
          <tbody>
            {sortedRaters.length === 0 ? (
              <tr><td colSpan={4} className="no-data">No ratings submitted yet</td></tr>
            ) : sortedRaters.map((r, i) => (
              <tr key={i}>
                <td><strong>{r.user.name}</strong></td>
                <td>{r.user.email}</td>
                <td>
                  <span className="stars">{'★'.repeat(r.rating)}{'☆'.repeat(5 - r.rating)}</span>
                  <span style={{ marginLeft: '0.4rem', color: '#555', fontSize: '0.9rem' }}>{r.rating}/5</span>
                </td>
                <td style={{ color: '#888', fontSize: '0.85rem' }}>{new Date(r.date).toLocaleDateString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default OwnerDashboard;
