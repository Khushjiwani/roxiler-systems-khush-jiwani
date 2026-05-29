import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'react-toastify';
import { useAuth } from '../context/AuthContext';

const validate = (form) => {
  const errs = {};
  if (form.name.length < 20 || form.name.length > 60) errs.name = 'Name must be 20–60 characters';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) errs.email = 'Invalid email';
  if (form.address.length > 400) errs.address = 'Address max 400 characters';
  if (form.password.length < 8 || form.password.length > 16) errs.password = 'Password must be 8–16 characters';
  else if (!/[A-Z]/.test(form.password)) errs.password = 'Must contain at least one uppercase letter';
  else if (!/[!@#$%^&*(),.?":{}|<>]/.test(form.password)) errs.password = 'Must contain at least one special character';
  return errs;
};

const Register = () => {
  const [form, setForm] = useState({ name: '', email: '', password: '', address: '' });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handle = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setErrors({ ...errors, [e.target.name]: '' });
  };

  const submit = async (e) => {
    e.preventDefault();
    const errs = validate(form);
    if (Object.keys(errs).length) { setErrors(errs); return; }
    setLoading(true);
    try {
      const { data } = await axios.post('/api/auth/register', form);
      login(data.token, data.user);
      toast.success('Account created successfully!');
      navigate('/');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-logo">🏪 Roxiler Systems</div>
        <h1>Create Account</h1>
        <p>Register as a normal user</p>
        <form onSubmit={submit}>
          <div className="form-group">
            <label>Full Name (20–60 characters)</label>
            <input name="name" value={form.name} onChange={handle} required placeholder="Enter your full name" />
            {errors.name && <div className="error-msg">{errors.name}</div>}
          </div>
          <div className="form-group">
            <label>Email Address</label>
            <input name="email" type="email" value={form.email} onChange={handle} required placeholder="you@example.com" />
            {errors.email && <div className="error-msg">{errors.email}</div>}
          </div>
          <div className="form-group">
            <label>Address (max 400 characters)</label>
            <input name="address" value={form.address} onChange={handle} required placeholder="Your address" />
            {errors.address && <div className="error-msg">{errors.address}</div>}
          </div>
          <div className="form-group">
            <label>Password (8–16 chars, 1 uppercase, 1 special)</label>
            <input name="password" type="password" value={form.password} onChange={handle} required placeholder="••••••••" />
            {errors.password && <div className="error-msg">{errors.password}</div>}
          </div>
          <button className="btn-primary" type="submit" disabled={loading}>
            {loading ? 'Creating Account...' : 'Create Account'}
          </button>
        </form>
        <div className="auth-link">
          Already have an account? <Link to="/login">Sign in</Link>
        </div>
      </div>
    </div>
  );
};

export default Register;
