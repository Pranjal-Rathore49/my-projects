// src/components/SeniorProfileEditor.js
import React, { useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

const SeniorProfileEditor = () => {
  const [formData, setFormData] = useState({ skills: '', bio: '' });
  const [message, setMessage] = useState('');
  const navigate = useNavigate();

  const onChange = (e) =>
    setFormData({ ...formData, [e.target.name]: e.target.value });

  const onSubmit = async (e) => {
    e.preventDefault();
    setMessage('Updating profile...');

    const token = localStorage.getItem('token');

    try {
      const skillsArray = formData.skills
        .split(',')
        .map((s) => s.trim())
        .filter((s) => s.length > 0);

      const config = { headers: { 'x-auth-token': token } };

      const res = await axios.post(
        'http://localhost:5000/api/profile/senior',
        { skills: skillsArray, bio: formData.bio },
        config
      );

      setMessage(res.data.msg + ' Redirecting...');
      setTimeout(() => navigate('/dashboard'), 2000);
    } catch (err) {
      console.error('Profile Update Error:', err);
      setMessage(
        err.response?.data?.msg ||
          'Error updating profile. Please try again.'
      );
    }
  };

  return (
    <div className="profile-page">
      {/* Main card */}
      <main className="profile-card">
        <h2 className="profile-title">Update Senior Profile</h2>

        <form className="profile-form" onSubmit={onSubmit}>
          <label className="profile-label">
            Skills (Comma separated, e.g., Python, React, MySQL)
            <input
              type="text"
              name="skills"
              value={formData.skills}
              onChange={onChange}
              placeholder="Python, Django, AWS"
            />
          </label>

          <label className="profile-label">
            Bio/Experience Summary
            <textarea
              name="bio"
              rows={4}
              value={formData.bio}
              onChange={onChange}
              placeholder="Briefly describe your experience and mentoring style."
            />
          </label>

          <button type="submit" className="profile-save-btn">
            SAVE PROFILE
          </button>

          <button
            type="button"
            className="profile-back-btn"
            onClick={() => navigate('/dashboard')}
          >
            Back to Dashboard
          </button>

          {message && <p className="profile-message">{message}</p>}
        </form>
      </main>
    </div>
  );
};

export default SeniorProfileEditor;
