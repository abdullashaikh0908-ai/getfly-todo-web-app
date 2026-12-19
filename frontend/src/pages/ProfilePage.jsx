import { useState } from 'react';
import { LockKeyhole, Save, UserRound } from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';

export default function ProfilePage() {
  const { user, updateUser } = useAuth();
  const [name, setName] = useState(user?.name || '');
  const [email, setEmail] = useState(user?.email || '');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [profileMessage, setProfileMessage] = useState('');
  const [passwordMessage, setPasswordMessage] = useState('');
  const [profileError, setProfileError] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [savingProfile, setSavingProfile] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);

  async function saveProfile(event) {
    event.preventDefault();
    setProfileMessage('');
    setProfileError('');
    setSavingProfile(true);
    try {
      const { data } = await api.patch('/auth/profile', { name, email });
      updateUser(data.user);
      setName(data.user.name);
      setEmail(data.user.email);
      setProfileMessage('Your profile details have been updated.');
    } catch (error) {
      setProfileError(error.response?.data?.message || 'Could not update your profile. Please try again.');
    } finally {
      setSavingProfile(false);
    }
  }

  async function changePassword(event) {
    event.preventDefault();
    setPasswordMessage('');
    setPasswordError('');
    setSavingPassword(true);
    try {
      const { data } = await api.patch('/auth/password', { currentPassword, newPassword });
      setPasswordMessage(data.message || 'Password changed successfully.');
      setCurrentPassword('');
      setNewPassword('');
    } catch (error) {
      setPasswordError(error.response?.data?.message || 'Could not change your password. Please try again.');
    } finally {
      setSavingPassword(false);
    }
  }

  return (
    <>
      <div className="welcome-row">
        <div>
          <span className="eyebrow">ACCOUNT SETTINGS</span>
          <h1>Your profile</h1>
          <p>Manage your personal details and keep your account secure.</p>
        </div>
      </div>

      <div className="profile-grid">
        <section className="content-card profile-card">
          <div className="profile-title">
            <div className="profile-icon"><UserRound size={19} /></div>
            <div>
              <h2>Personal information</h2>
              <p>Update the name and email address on your account.</p>
            </div>
          </div>
          <form onSubmit={saveProfile} className="form-stack profile-form">
            <label>
              Full name
              <input value={name} onChange={event => setName(event.target.value)}
                minLength="2" maxLength="60" autoComplete="name" required />
            </label>
            <label>
              Email address
              <input type="email" value={email} onChange={event => setEmail(event.target.value)}
                autoComplete="email" required />
              <span className="field-hint">Your updated email will be used the next time you sign in.</span>
            </label>
            {profileError && <p className="form-error">{profileError}</p>}
            {profileMessage && <p className="success-message">{profileMessage}</p>}
            <button className="btn btn-primary" disabled={savingProfile}>
              <Save size={16} /> {savingProfile ? 'Saving…' : 'Save profile'}
            </button>
          </form>
        </section>

        <section className="content-card profile-card">
          <div className="profile-title">
            <div className="profile-icon"><LockKeyhole size={19} /></div>
            <div>
              <h2>Change password</h2>
              <p>Confirm your current password before choosing a new one.</p>
            </div>
          </div>
          <form onSubmit={changePassword} className="form-stack profile-form">
            <label>
              Current password
              <input type="password" value={currentPassword}
                onChange={event => setCurrentPassword(event.target.value)}
                autoComplete="current-password" required />
            </label>
            <label>
              New password
              <input type="password" value={newPassword}
                onChange={event => setNewPassword(event.target.value)}
                minLength="8" autoComplete="new-password" required />
              <span className="field-hint">Use at least 8 characters.</span>
            </label>
            {passwordError && <p className="form-error">{passwordError}</p>}
            {passwordMessage && <p className="success-message">{passwordMessage}</p>}
            <button className="btn btn-primary" disabled={savingPassword}>
              <LockKeyhole size={16} /> {savingPassword ? 'Updating…' : 'Update password'}
            </button>
          </form>
        </section>
      </div>
    </>
  );
}
