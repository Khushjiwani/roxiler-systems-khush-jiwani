import React, { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';

const StarPicker = ({ value, onChange }) => (
  <div className="star-rating">
    {[1, 2, 3, 4, 5].map(n => (
      <span
        key={n}
        className={`star ${n <= (value || 0) ? 'filled' : ''}`}
        onClick={() => onChange(n)}
      >★</span>
    ))}
  </div>
);

const UserDashboard = () => {
  const [stores, setStores] = useState([]);
  const [filters, setFilters] = useState({ name: '', address: '' });
  const [pendingRatings, setPendingRatings] = useState({});
  const [submitting, setSubmitting] = useState({});

  const fetchStores = useCallback(async () => {
    try {
      const { data } = await axios.get('/api/stores', { params: filters });
      setStores(data.stores);
    } catch {
      toast.error('Failed to load stores');
    }
  }, [filters]);

  useEffect(() => { fetchStores(); }, [fetchStores]);

  const handleRatingChange = (storeId, val) => {
    setPendingRatings(prev => ({ ...prev, [storeId]: val }));
  };

  const submitRating = async (storeId) => {
    const rating = pendingRatings[storeId];
    if (!rating) return toast.warn('Please select a rating');
    setSubmitting(prev => ({ ...prev, [storeId]: true }));
    try {
      await axios.post('/api/stores/rate', { store_id: storeId, rating });
      toast.success('Rating submitted!');
      setPendingRatings(prev => { const n = { ...prev }; delete n[storeId]; return n; });
      fetchStores();
    } catch {
      toast.error('Failed to submit rating');
    } finally {
      setSubmitting(prev => ({ ...prev, [storeId]: false }));
    }
  };

  return (
    <div className="dashboard">
      <div className="dashboard-header">
        <h1>🏪 Browse Stores</h1>
        <p>Discover and rate stores near you</p>
      </div>

      <div style={{ display: 'flex', gap: '0.8rem', marginBottom: '1.5rem', flexWrap: 'wrap' }}>
        <input
          style={{ padding: '0.6rem 1rem', borderRadius: 8, border: '1.5px solid #ddd', fontSize: '0.9rem', minWidth: 220 }}
          placeholder="🔍 Search by store name..."
          value={filters.name}
          onChange={e => setFilters({ ...filters, name: e.target.value })}
        />
        <input
          style={{ padding: '0.6rem 1rem', borderRadius: 8, border: '1.5px solid #ddd', fontSize: '0.9rem', minWidth: 220 }}
          placeholder="📍 Search by address..."
          value={filters.address}
          onChange={e => setFilters({ ...filters, address: e.target.value })}
        />
      </div>

      {stores.length === 0 ? (
        <div className="no-data">No stores found. Try adjusting your search.</div>
      ) : (
        <div className="stores-grid">
          {stores.map(store => (
            <div className="store-card" key={store.id}>
              <h3>🏬 {store.name}</h3>
              <div className="address">📍 {store.address}</div>
              <div style={{ fontSize: '0.82rem', color: '#aaa' }}>✉️ {store.email}</div>

              <div className="rating-section">
                <div className="avg-rating">
                  {store.averageRating ? (
                    <>
                      <span className="rating-num">{store.averageRating}</span>
                      <span className="stars">{'★'.repeat(Math.round(store.averageRating))}</span>
                      <span className="rating-count">({store.ratingCount} ratings)</span>
                    </>
                  ) : (
                    <span style={{ color: '#aaa', fontSize: '0.9rem' }}>No ratings yet</span>
                  )}
                </div>

                <div className="your-rating">
                  <label>
                    {store.userRating ? '✏️ Your rating (click to modify):' : '⭐ Rate this store:'}
                  </label>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.8rem', marginTop: '0.4rem' }}>
                    <StarPicker
                      value={pendingRatings[store.id] ?? store.userRating}
                      onChange={val => handleRatingChange(store.id, val)}
                    />
                    {pendingRatings[store.id] && pendingRatings[store.id] !== store.userRating && (
                      <button
                        className="btn-sm primary"
                        onClick={() => submitRating(store.id)}
                        disabled={submitting[store.id]}
                      >
                        {submitting[store.id] ? '...' : store.userRating ? 'Update' : 'Submit'}
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default UserDashboard;
