import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'react-toastify';

const UpdatePassword = () => {
  const [form, setForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handle = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setErrors({ ...errors, [e.target.name]: '' });
  };

  const validate = () => {
    const e = {};
    if (!form.currentPassword) e.currentPassword = 'Required';
    if (!/^(?=.*[A-Z])(?=.*[!@#$%^&*(),.?":{}|<>]).{8,16}$/.test(form.newPassword))
      e.newPassword = 'Password: 8-16 chars, 1 uppercase, 1 special character';
    if (form.newPassword !== form.confirmPassword)
      e.confirmPassword = 'Passwords do not match';
    return e;
  };

  const submit = async (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }
    setLoading(true);
    try {
      await axios.put('/api/auth/update-password', {
        currentPassword: form.currentPassword,
        newPassword: form.newPassword,
      });
      toast.success('Password updated successfully!');
      navigate('/');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update password');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <h1>🔒 Update Password</h1>
        <p>Change your account password</p>
        <form onSubmit={submit}>
          <div className="form-group">
            <label>Current Password</label>
            <input name="currentPassword" type="password" value={form.currentPassword} onChange={handle} required />
            {errors.currentPassword && <div className="error-msg">{errors.currentPassword}</div>}
          </div>
          <div className="form-group">
            <label>New Password (8–16 chars, 1 uppercase, 1 special)</label>
            <input name="newPassword" type="password" value={form.newPassword} onChange={handle} required />
            {errors.newPassword && <div className="error-msg">{errors.newPassword}</div>}
          </div>
          <div className="form-group">
            <label>Confirm New Password</label>
            <input name="confirmPassword" type="password" value={form.confirmPassword} onChange={handle} required />
            {errors.confirmPassword && <div className="error-msg">{errors.confirmPassword}</div>}
          </div>
          <button className="btn-primary" type="submit" disabled={loading}>
            {loading ? 'Updating...' : 'Update Password'}
          </button>
        </form>
        <div className="auth-link">
          <span style={{ cursor: 'pointer', color: '#e94560' }} onClick={() => navigate(-1)}>← Go Back</span>
        </div>
      </div>
    </div>
  );
};

export default UpdatePassword;
