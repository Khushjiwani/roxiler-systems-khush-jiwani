import React, { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';

const PASS_RE = /^(?=.*[A-Z])(?=.*[!@#$%^&*(),.?":{}|<>]).{8,16}$/;
const NAME_RE = /^.{20,60}$/;

const AddModal = ({ type, onClose, onSave }) => {
  const [form, setForm] = useState({ name: '', email: '', password: '', address: '', role: 'user' });
  const [errors, setErrors] = useState({});
  const handle = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const validate = () => {
    const e = {};
    if (!NAME_RE.test(form.name)) e.name = 'Name must be 20–60 characters';
    if (!/\S+@\S+\.\S+/.test(form.email)) e.email = 'Invalid email';
    if (!form.address || form.address.length > 400) e.address = 'Address required (max 400 chars)';
    if (!PASS_RE.test(form.password)) e.password = 'Password: 8-16 chars, 1 uppercase, 1 special';
    return e;
  };

  const submit = async (e) => {
    e.preventDefault();
    if (type === 'user') {
      const errs = validate();
      if (Object.keys(errs).length) { setErrors(errs); return; }
    }
    try {
      const url = type === 'user' ? '/api/admin/users' : '/api/admin/stores';
      await axios.post(url, form);
      toast.success(`${type === 'user' ? 'User' : 'Store'} created!`);
      onSave();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create');
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <h2>Add New {type === 'user' ? 'User' : 'Store'}</h2>
        <form onSubmit={submit}>
          <div className="form-group">
            <label>Name (20–60 chars)</label>
            <input name="name" value={form.name} onChange={handle} required />
            {errors.name && <div className="error-msg">{errors.name}</div>}
          </div>
          <div className="form-group">
            <label>Email</label>
            <input name="email" type="email" value={form.email} onChange={handle} required />
            {errors.email && <div className="error-msg">{errors.email}</div>}
          </div>
          <div className="form-group">
            <label>Address (max 400 chars)</label>
            <input name="address" value={form.address} onChange={handle} required />
            {errors.address && <div className="error-msg">{errors.address}</div>}
          </div>
          {type === 'user' && (
            <>
              <div className="form-group">
                <label>Password</label>
                <input name="password" type="password" value={form.password} onChange={handle} required />
                {errors.password && <div className="error-msg">{errors.password}</div>}
              </div>
              <div className="form-group">
                <label>Role</label>
                <select name="role" value={form.role} onChange={handle}>
                  <option value="user">Normal User</option>
                  <option value="admin">Admin</option>
                  <option value="store_owner">Store Owner</option>
                </select>
              </div>
            </>
          )}
          <div className="modal-footer">
            <button type="button" className="btn-secondary" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn-sm primary">Create</button>
          </div>
        </form>
      </div>
    </div>
  );
};

const SortTh = ({ label, field, sortBy, order, onSort }) => (
  <th onClick={() => onSort(field)}>
    {label}
    <span className="sort-icon">
      {sortBy === field ? (order === 'ASC' ? ' ▲' : ' ▼') : ' ⇅'}
    </span>
  </th>
);

const AdminDashboard = () => {
  const [tab, setTab] = useState('dashboard');
  const [stats, setStats] = useState({});
  const [users, setUsers] = useState([]);
  const [stores, setStores] = useState([]);
  const [modal, setModal] = useState(null);
  const [userFilters, setUserFilters] = useState({ name: '', email: '', address: '', role: '' });
  const [storeFilters, setStoreFilters] = useState({ name: '', email: '', address: '' });
  const [userSort, setUserSort] = useState({ sortBy: 'name', order: 'ASC' });
  const [storeSort, setStoreSort] = useState({ sortBy: 'name', order: 'ASC' });

  const fetchStats = useCallback(async () => {
    const { data } = await axios.get('/api/admin/dashboard');
    setStats(data);
  }, []);

  const fetchUsers = useCallback(async () => {
    const params = { ...userFilters, ...userSort };
    const { data } = await axios.get('/api/admin/users', { params });
    setUsers(data.users);
  }, [userFilters, userSort]);

  const fetchStores = useCallback(async () => {
    const params = { ...storeFilters, ...storeSort };
    const { data } = await axios.get('/api/admin/stores', { params });
    setStores(data.stores);
  }, [storeFilters, storeSort]);

  useEffect(() => { fetchStats(); }, [fetchStats]);
  useEffect(() => { if (tab === 'users') fetchUsers(); }, [tab, fetchUsers]);
  useEffect(() => { if (tab === 'stores') fetchStores(); }, [tab, fetchStores]);

  const handleUserSort = (field) => {
    setUserSort(prev => ({ sortBy: field, order: prev.sortBy === field && prev.order === 'ASC' ? 'DESC' : 'ASC' }));
  };
  const handleStoreSort = (field) => {
    setStoreSort(prev => ({ sortBy: field, order: prev.sortBy === field && prev.order === 'ASC' ? 'DESC' : 'ASC' }));
  };

  const Stars = ({ val }) => {
    if (!val) return <span style={{ color: '#aaa' }}>No ratings</span>;
    return <span className="stars">{'★'.repeat(Math.round(val))}{'☆'.repeat(5 - Math.round(val))} <span style={{ color: '#333', fontSize: '0.85rem' }}>{val}</span></span>;
  };

  return (
    <div className="dashboard">
      {modal && (
        <AddModal
          type={modal}
          onClose={() => setModal(null)}
          onSave={() => {
            setModal(null);
            fetchStats();
            if (modal === 'user') fetchUsers();
            else fetchStores();
          }}
        />
      )}

      <div className="dashboard-header">
        <h1>🛡️ Admin Dashboard</h1>
        <p>Manage users, stores, and ratings</p>
      </div>

      <div className="tabs">
        {['dashboard', 'users', 'stores'].map(t => (
          <button key={t} className={`tab-btn ${tab === t ? 'active' : ''}`} onClick={() => setTab(t)}>
            {t === 'dashboard' ? '📊 Overview' : t === 'users' ? '👥 Users' : '🏪 Stores'}
          </button>
        ))}
      </div>

      {tab === 'dashboard' && (
        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-icon blue">👥</div>
            <div><div className="stat-value">{stats.totalUsers ?? '—'}</div><div className="stat-label">Total Users</div></div>
          </div>
          <div className="stat-card">
            <div className="stat-icon green">🏪</div>
            <div><div className="stat-value">{stats.totalStores ?? '—'}</div><div className="stat-label">Total Stores</div></div>
          </div>
          <div className="stat-card">
            <div className="stat-icon orange">⭐</div>
            <div><div className="stat-value">{stats.totalRatings ?? '—'}</div><div className="stat-label">Total Ratings</div></div>
          </div>
        </div>
      )}

      {tab === 'users' && (
        <div className="table-card">
          <div className="table-toolbar">
            <h2>All Users</h2>
            <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap', alignItems: 'center' }}>
              <div className="search-filters">
                <input placeholder="Search name..." value={userFilters.name} onChange={e => setUserFilters({ ...userFilters, name: e.target.value })} />
                <input placeholder="Search email..." value={userFilters.email} onChange={e => setUserFilters({ ...userFilters, email: e.target.value })} />
                <input placeholder="Search address..." value={userFilters.address} onChange={e => setUserFilters({ ...userFilters, address: e.target.value })} />
                <select value={userFilters.role} onChange={e => setUserFilters({ ...userFilters, role: e.target.value })}>
                  <option value="">All Roles</option>
                  <option value="admin">Admin</option>
                  <option value="user">User</option>
                  <option value="store_owner">Store Owner</option>
                </select>
              </div>
              <button className="btn-sm primary" onClick={() => setModal('user')}>+ Add User</button>
            </div>
          </div>
          <table>
            <thead>
              <tr>
                <SortTh label="Name" field="name" sortBy={userSort.sortBy} order={userSort.order} onSort={handleUserSort} />
                <SortTh label="Email" field="email" sortBy={userSort.sortBy} order={userSort.order} onSort={handleUserSort} />
                <SortTh label="Address" field="address" sortBy={userSort.sortBy} order={userSort.order} onSort={handleUserSort} />
                <SortTh label="Role" field="role" sortBy={userSort.sortBy} order={userSort.order} onSort={handleUserSort} />
                <th>Rating</th>
              </tr>
            </thead>
            <tbody>
              {users.length === 0 ? (
                <tr><td colSpan={5} className="no-data">No users found</td></tr>
              ) : users.map(u => (
                <tr key={u.id}>
                  <td><strong>{u.name}</strong></td>
                  <td>{u.email}</td>
                  <td style={{ maxWidth: 200, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{u.address}</td>
                  <td><span className={`badge ${u.role}`}>{u.role.replace('_', ' ')}</span></td>
                  <td>{u.role === 'store_owner' ? <Stars val={u.averageRating} /> : '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'stores' && (
        <div className="table-card">
          <div className="table-toolbar">
            <h2>All Stores</h2>
            <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap', alignItems: 'center' }}>
              <div className="search-filters">
                <input placeholder="Search name..." value={storeFilters.name} onChange={e => setStoreFilters({ ...storeFilters, name: e.target.value })} />
                <input placeholder="Search email..." value={storeFilters.email} onChange={e => setStoreFilters({ ...storeFilters, email: e.target.value })} />
                <input placeholder="Search address..." value={storeFilters.address} onChange={e => setStoreFilters({ ...storeFilters, address: e.target.value })} />
              </div>
              <button className="btn-sm primary" onClick={() => setModal('store')}>+ Add Store</button>
            </div>
          </div>
          <table>
            <thead>
              <tr>
                <SortTh label="Name" field="name" sortBy={storeSort.sortBy} order={storeSort.order} onSort={handleStoreSort} />
                <SortTh label="Email" field="email" sortBy={storeSort.sortBy} order={storeSort.order} onSort={handleStoreSort} />
                <SortTh label="Address" field="address" sortBy={storeSort.sortBy} order={storeSort.order} onSort={handleStoreSort} />
                <th>Overall Rating</th>
              </tr>
            </thead>
            <tbody>
              {stores.length === 0 ? (
                <tr><td colSpan={4} className="no-data">No stores found</td></tr>
              ) : stores.map(s => (
                <tr key={s.id}>
                  <td><strong>{s.name}</strong></td>
                  <td>{s.email}</td>
                  <td style={{ maxWidth: 200, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{s.address}</td>
                  <td>
                    {s.averageRating
                      ? <><span className="stars">{'★'.repeat(Math.round(s.averageRating))}</span> <span style={{ fontSize: '0.85rem' }}>{s.averageRating} ({s.ratingCount})</span></>
                      : <span style={{ color: '#aaa' }}>No ratings yet</span>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;
