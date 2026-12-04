import { useEffect, useState } from 'react';
import { api } from '../api';
import { getT } from '../i18n';
import { Button, Card } from './ui';

const fieldCls =
  'h-10 w-full rounded-lg border border-line-strong bg-white px-3 text-[13px] text-ink outline-none focus:border-brand-line focus:ring-2 focus:ring-brand-soft disabled:bg-canvas disabled:text-ink-2';

const THEMES = [
  { key: 'light', label: 'Light Mode', desc: 'Clean bright workspace', bg: 'bg-[#f7f8fa]', card: 'bg-white border-[#e7eaf0]', bar: 'bg-[#5354d9]' },
  { key: 'dark', label: 'Dark Mode', desc: 'Low-light comfort', bg: 'bg-[#181b26]', card: 'bg-[#232736] border-[#32384d]', bar: 'bg-[#7374e8]' },
  { key: 'system', label: 'System Default', desc: 'Match OS appearance', bg: 'bg-gradient-to-r from-[#f7f8fa] to-[#181b26]', card: 'bg-white/90 border-[#d2d7e2]', bar: 'bg-[#5354d9]' },
];

export default function SettingsPage({ lang = 'en', onThemeChange, onLangChange, onProfileSaved }) {
  const t = getT(lang).settings;
  const [settings, setSettings] = useState(null);
  const [editing, setEditing] = useState(false);
  const [profile, setProfile] = useState({ name: '', email: '', university: '' });
  const [prefs, setPrefs] = useState({ theme: 'light', language: lang, date_format: 'MMM D, YYYY', time_format: '12h', calendar_start_day: 'monday', default_sort: 'priority' });
  const [pw, setPw] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');
  const [confirmDelete, setConfirmDelete] = useState(false);

  useEffect(() => {
    api.settings().then((s) => {
      setSettings(s);
      setProfile({ name: s.name || '', email: s.email || '', university: s.university || '' });
      setPrefs({
        theme: s.theme || 'light',
        language: s.language || lang,
        date_format: s.date_format || 'MMM D, YYYY',
        time_format: s.time_format || '12h',
        calendar_start_day: s.calendar_start_day || 'monday',
        default_sort: s.default_sort || 'priority',
      });
    });
  }, []);

  const flash = (msg) => {
    setError('');
    setNotice(msg);
    setTimeout(() => setNotice(''), 2500);
  };

  if (!settings) {
    return (
      <main className="p-8">
        <Card className="p-8 text-center text-xs text-ink-3">Loading settings…</Card>
      </main>
    );
  }

  const initials = profile.name.split(' ').map((p) => p[0]).join('').slice(0, 2).toUpperCase() || 'AM';

  const saveProfile = async (e) => {
    e.preventDefault();
    try {
      await api.updateProfile(profile);
      setEditing(false);
      onProfileSaved?.();
      flash('Profile updated.');
    } catch (err) {
      setError(err.message);
    }
  };

  const savePrefs = async (nextPrefs) => {
    setPrefs(nextPrefs);
    if (nextPrefs.theme !== prefs.theme) onThemeChange?.(nextPrefs.theme);
    if (nextPrefs.language !== prefs.language) onLangChange?.(nextPrefs.language);
    try {
      await api.updatePreferences(nextPrefs);
      flash('Preferences saved.');
    } catch (err) {
      setError(err.message);
    }
  };

  const submitPassword = async (e) => {
    e.preventDefault();
    if (pw.newPassword !== pw.confirmPassword) {
      return setError('New passwords do not match.');
    }
    try {
      await api.changePassword(pw);
      setPw({ currentPassword: '', newPassword: '', confirmPassword: '' });
      flash('Password updated.');
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <main className="flex flex-col gap-6 p-8">
      <div className="flex h-16 items-center justify-between">
        <div className="flex flex-col gap-2">
          <p className="text-[26px] font-semibold text-ink">{t.title}</p>
          <p className="text-[13px] text-ink-2">{t.sub}</p>
        </div>
        {notice && <span className="rounded-lg bg-done-bg px-3 py-1.5 text-xs font-medium text-done">{notice}</span>}
      </div>

      {error && <p className="rounded-lg bg-high-bg px-4 py-2.5 text-xs text-high">{error}</p>}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Profile Information */}
        <Card className="flex flex-col gap-5 p-6">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-ink">Profile Information</h2>
            {!editing && (
              <Button variant="secondary" size="sm" onClick={() => setEditing(true)}>Edit Profile</Button>
            )}
          </div>

          <div className="flex items-center gap-4">
            <div className="flex size-14 items-center justify-center rounded-full bg-brand-soft text-base font-semibold text-brand">
              {initials}
            </div>
            <div>
              <p className="text-sm font-semibold text-ink">{profile.name}</p>
              <p className="text-xs text-ink-3">{profile.email}</p>
            </div>
          </div>

          <form onSubmit={saveProfile} className="flex flex-col gap-4">
            <label className="flex flex-col gap-1.5">
              <span className="text-xs font-medium text-ink">Full Name</span>
              <input
                className={fieldCls}
                value={profile.name}
                disabled={!editing}
                onChange={(e) => setProfile({ ...profile, name: e.target.value })}
                required
              />
            </label>
            <label className="flex flex-col gap-1.5">
              <span className="text-xs font-medium text-ink">Email Address</span>
              <input
                type="email"
                className={fieldCls}
                value={profile.email}
                disabled={!editing}
                onChange={(e) => setProfile({ ...profile, email: e.target.value })}
                required
              />
            </label>
            <label className="flex flex-col gap-1.5">
              <span className="text-xs font-medium text-ink">University Name (optional)</span>
              <input
                className={fieldCls}
                value={profile.university}
                disabled={!editing}
                onChange={(e) => setProfile({ ...profile, university: e.target.value })}
                placeholder="e.g. State University"
              />
            </label>
            {editing && (
              <div className="flex justify-end gap-2 pt-1">
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => {
                    setEditing(false);
                    setProfile({ name: settings.name || '', email: settings.email || '', university: settings.university || '' });
                  }}
                >
                  Cancel
                </Button>
                <Button type="submit" size="sm">Save Changes</Button>
              </div>
            )}
          </form>
        </Card>

        {/* Appearance Settings */}
        <Card className="flex flex-col gap-5 p-6">
          <div>
            <h2 className="text-sm font-semibold text-ink">Appearance</h2>
            <p className="mt-1 text-xs text-ink-3">Choose how Studyplan looks on your device.</p>
          </div>

          <div className="grid grid-cols-3 gap-3">
            {THEMES.map((t) => {
              const active = prefs.theme === t.key;
              return (
                <button
                  key={t.key}
                  type="button"
                  onClick={() => savePrefs({ ...prefs, theme: t.key })}
                  className={`flex flex-col gap-2.5 rounded-xl border p-3 text-left transition-all ${
                    active ? 'border-brand bg-brand-soft/40 ring-2 ring-brand-soft' : 'border-line bg-white hover:bg-hover'
                  }`}
                >
                  <div className={`flex h-16 w-full flex-col justify-between rounded-lg p-2 ${t.bg}`}>
                    <div className={`h-2 w-10 rounded ${t.bar}`} />
                    <div className={`h-6 w-full rounded border ${t.card}`} />
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-ink">{t.label}</p>
                    <p className="text-[10px] text-ink-3">{t.desc}</p>
                  </div>
                </button>
              );
            })}
          </div>
        </Card>

        {/* Account Preferences */}
        <Card className="flex flex-col gap-4 p-6">
          <h2 className="text-sm font-semibold text-ink">{t.prefs}</h2>
          <div className="grid grid-cols-2 gap-4">
            <label className="col-span-2 flex flex-col gap-1.5">
              <span className="text-xs font-medium text-ink">{t.language}</span>
              <select
                className={fieldCls}
                value={prefs.language}
                onChange={(e) => savePrefs({ ...prefs, language: e.target.value })}
              >
                <option value="en">English</option>
                <option value="id">Bahasa Indonesia</option>
              </select>
            </label>
            <label className="flex flex-col gap-1.5">
              <span className="text-xs font-medium text-ink">Preferred Date Format</span>
              <select
                className={fieldCls}
                value={prefs.date_format}
                onChange={(e) => savePrefs({ ...prefs, date_format: e.target.value })}
              >
                <option value="MMM D, YYYY">Oct 21, 2026</option>
                <option value="DD/MM/YYYY">21/10/2026</option>
                <option value="YYYY-MM-DD">2026-10-21</option>
              </select>
            </label>
            <label className="flex flex-col gap-1.5">
              <span className="text-xs font-medium text-ink">Time Format</span>
              <select
                className={fieldCls}
                value={prefs.time_format}
                onChange={(e) => savePrefs({ ...prefs, time_format: e.target.value })}
              >
                <option value="12h">12-hour (11:59 PM)</option>
                <option value="24h">24-hour (23:59)</option>
              </select>
            </label>
            <label className="flex flex-col gap-1.5">
              <span className="text-xs font-medium text-ink">Calendar Starting Day</span>
              <select
                className={fieldCls}
                value={prefs.calendar_start_day}
                onChange={(e) => savePrefs({ ...prefs, calendar_start_day: e.target.value })}
              >
                <option value="monday">Monday</option>
                <option value="sunday">Sunday</option>
              </select>
            </label>
            <label className="flex flex-col gap-1.5">
              <span className="text-xs font-medium text-ink">Default Task Sorting</span>
              <select
                className={fieldCls}
                value={prefs.default_sort}
                onChange={(e) => savePrefs({ ...prefs, default_sort: e.target.value })}
              >
                <option value="priority">Priority: Highest First</option>
                <option value="deadline">Deadline: Soonest First</option>
                <option value="recent">Recently Added</option>
              </select>
            </label>
          </div>
        </Card>

        {/* Security & Account Actions */}
        <div className="flex flex-col gap-5">
          <Card className="flex flex-col gap-4 p-6">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold text-ink">Security</h2>
              <Button variant="secondary" size="sm" onClick={() => flash('Signed out of current session.')}>Logout</Button>
            </div>
            <form onSubmit={submitPassword} className="flex flex-col gap-3">
              <input
                type="password"
                className={fieldCls}
                placeholder="Current Password"
                value={pw.currentPassword}
                onChange={(e) => setPw({ ...pw, currentPassword: e.target.value })}
                required
              />
              <div className="grid grid-cols-2 gap-3">
                <input
                  type="password"
                  className={fieldCls}
                  placeholder="New Password"
                  value={pw.newPassword}
                  onChange={(e) => setPw({ ...pw, newPassword: e.target.value })}
                  required
                />
                <input
                  type="password"
                  className={fieldCls}
                  placeholder="Confirm New Password"
                  value={pw.confirmPassword}
                  onChange={(e) => setPw({ ...pw, confirmPassword: e.target.value })}
                  required
                />
              </div>
              <div className="flex justify-end">
                <Button type="submit" size="sm">Change Password</Button>
              </div>
            </form>
          </Card>

          <Card className="flex items-center justify-between border-high/30 bg-high-bg/30 p-5">
            <div>
              <h2 className="text-sm font-semibold text-high">Delete Account</h2>
              <p className="mt-0.5 text-xs text-ink-2">Permanently remove your account and all academic tasks.</p>
            </div>
            <Button variant="danger" size="sm" onClick={() => setConfirmDelete(true)}>Delete Account</Button>
          </Card>
        </div>
      </div>

      {confirmDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/30 p-4" onMouseDown={() => setConfirmDelete(false)}>
          <div className="w-full max-w-[400px] rounded-xl border border-line bg-white p-6 shadow-xl" onMouseDown={(e) => e.stopPropagation()}>
            <h3 className="text-base font-semibold text-ink">Delete Account?</h3>
            <p className="mt-2 text-xs leading-relaxed text-ink-2">
              This will permanently delete your Studyplan account, subjects, and tasks. This action cannot be undone.
            </p>
            <div className="mt-5 flex justify-end gap-2">
              <Button variant="secondary" size="sm" onClick={() => setConfirmDelete(false)}>Cancel</Button>
              <Button variant="danger" size="sm" onClick={() => { setConfirmDelete(false); flash('Account deletion is disabled in demo mode.'); }}>
                Delete Account
              </Button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
