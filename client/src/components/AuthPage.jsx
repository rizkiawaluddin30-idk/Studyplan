import { useState } from 'react';
import { api } from '../api';
import { icons } from '../assets/icons';
import { getT } from '../i18n';
import { Button } from './ui';

const fieldCls =
  'h-10 w-full rounded-lg border border-line-strong bg-white px-3 text-[13px] text-ink outline-none focus:border-brand-line focus:ring-2 focus:ring-brand-soft';

export default function AuthPage({ initialMode = 'login', lang = 'en', onLangChange, onAuthenticated }) {
  const t = getT(lang).auth;
  const [mode, setMode] = useState(initialMode); // 'login' | 'register'
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const [loginForm, setLoginForm] = useState({ email: '', password: '', remember: true });
  const [regForm, setRegForm] = useState({ name: '', email: '', password: '', confirmPassword: '', terms: false });
  const [otpState, setOtpState] = useState(null); // { email, devOtp? }
  const [otpCode, setOtpCode] = useState('');

  const switchMode = (next) => {
    setMode(next);
    setOtpState(null);
    setOtpCode('');
    setError('');
    setSuccess('');
    setShowPw(false);
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    if (!loginForm.email.includes('@')) return setError('Please enter a valid email address.');
    if (!loginForm.password) return setError('Please enter your password.');
    setLoading(true);
    setError('');
    try {
      const res = await api.login({ email: loginForm.email, password: loginForm.password });
      if (res.requiresOtp) {
        setOtpState({ email: res.email, devOtp: res.devOtp });
      } else {
        onAuthenticated(res.user);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    if (!regForm.name.trim()) return setError('Full name is required.');
    if (!regForm.email.includes('@')) return setError('Please enter a valid email address.');
    if (regForm.password.length < 6) return setError('Password must be at least 6 characters.');
    if (regForm.password !== regForm.confirmPassword) return setError('Passwords do not match.');
    if (!regForm.terms) return setError('Please accept the Terms and Conditions.');
    setLoading(true);
    setError('');
    try {
      const res = await api.register({ name: regForm.name, email: regForm.email, password: regForm.password });
      if (res.requiresOtp) {
        setOtpState({ email: res.email, devOtp: res.devOtp });
      } else {
        setSuccess('Account created! Redirecting to your workspace…');
        setTimeout(() => onAuthenticated(res.user), 800);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    if (!otpCode.trim()) return setError('Please enter the 6-digit verification code.');
    setLoading(true);
    setError('');
    try {
      const res = await api.verifyOtp({ email: otpState.email, code: otpCode.trim() });
      onAuthenticated(res.user);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen bg-canvas">
      {/* Left: Form */}
      <div className="flex flex-1 flex-col justify-center px-6 py-12 sm:px-12 lg:px-20">
        <div className="mx-auto w-full max-w-[400px]">
          <div className="mb-8 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="flex size-8 items-center justify-center rounded-[9px] bg-brand">
                <img src={icons.logoBook} alt="" className="size-[19px]" />
              </div>
              <span className="text-[19px] font-medium text-ink">Studyplan</span>
            </div>
            <div className="flex rounded-lg border border-line bg-white p-0.5 text-[11px]">
              {['en', 'id'].map((code) => (
                <button
                  key={code}
                  type="button"
                  onClick={() => onLangChange?.(code)}
                  className={`rounded-md px-2 py-1 font-medium uppercase ${lang === code ? 'bg-brand-soft text-brand' : 'text-ink-3 hover:text-ink'}`}
                >
                  {code}
                </button>
              ))}
            </div>
          </div>

          {otpState ? (
            <>
              <h1 className="text-[26px] font-semibold text-ink">
                {lang === 'id' ? 'Verifikasi Email Anda' : 'Check Your Email'}
              </h1>
              <p className="mt-1.5 text-[13px] text-ink-2">
                {lang === 'id'
                  ? `Kami telah mengirim kode OTP 6 digit ke ${otpState.email}.`
                  : `We sent a 6-digit verification code to ${otpState.email}.`}
              </p>
              {otpState.devOtp && (
                <p className="mt-3 rounded-lg bg-brand-soft px-3 py-2 text-xs text-brand">
                  Dev mode (RESEND_API_KEY not set): <strong>{otpState.devOtp}</strong>
                </p>
              )}
              <form onSubmit={handleVerifyOtp} className="mt-6 flex flex-col gap-4">
                <label className="flex flex-col gap-1.5">
                  <span className="text-xs font-medium text-ink">
                    {lang === 'id' ? 'Kode Verifikasi (6 digit)' : 'Verification Code (6 digits)'}
                  </span>
                  <input
                    className={`${fieldCls} text-center tracking-[0.3em] font-semibold`}
                    value={otpCode}
                    onChange={(e) => setOtpCode(e.target.value)}
                    placeholder="000000"
                    maxLength={6}
                    autoFocus
                    required
                  />
                </label>
                {error && <p className="rounded-lg bg-high-bg px-3 py-2 text-xs text-high">{error}</p>}
                <Button type="submit" disabled={loading} className="w-full">
                  {loading ? (lang === 'id' ? 'Memverifikasi…' : 'Verifying…') : (lang === 'id' ? 'Verifikasi & Masuk' : 'Verify & Sign In')}
                </Button>
                <button
                  type="button"
                  onClick={() => { setOtpState(null); setOtpCode(''); setError(''); }}
                  className="text-center text-xs font-medium text-ink-3 hover:text-ink"
                >
                  {lang === 'id' ? '← Kembali' : '← Back'}
                </button>
              </form>
            </>
          ) : mode === 'login' ? (
            <>
              <h1 className="text-[26px] font-semibold text-ink">{t.welcomeBack}</h1>
              <p className="mt-1.5 text-[13px] text-ink-2">{t.loginSub}</p>

              <form onSubmit={handleLogin} className="mt-7 flex flex-col gap-4">
                <label className="flex flex-col gap-1.5">
                  <span className="text-xs font-medium text-ink">{t.email}</span>
                  <input
                    type="email"
                    className={fieldCls}
                    value={loginForm.email}
                    onChange={(e) => setLoginForm({ ...loginForm, email: e.target.value })}
                    placeholder="Email"
                    required
                  />
                </label>

                <label className="flex flex-col gap-1.5">
                  <span className="text-xs font-medium text-ink">{t.password}</span>
                  <div className="flex h-10 items-center rounded-lg border border-line-strong bg-white px-3 focus-within:border-brand-line focus-within:ring-2 focus-within:ring-brand-soft">
                    <input
                      type={showPw ? 'text' : 'password'}
                      className="min-w-0 flex-1 bg-transparent text-[13px] text-ink outline-none"
                      value={loginForm.password}
                      onChange={(e) => setLoginForm({ ...loginForm, password: e.target.value })}
                      placeholder={t.passwordPlaceholder}
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowPw((v) => !v)}
                      className="text-[11px] font-medium text-ink-3 hover:text-brand"
                    >
                      {showPw ? t.hide : t.show}
                    </button>
                  </div>
                </label>

                <div className="flex items-center justify-between text-xs">
                  <label className="flex cursor-pointer items-center gap-2 text-ink-2">
                    <input
                      type="checkbox"
                      checked={loginForm.remember}
                      onChange={(e) => setLoginForm({ ...loginForm, remember: e.target.checked })}
                      className="size-3.5 accent-brand"
                    />
                    {t.remember}
                  </label>
                  <button
                    type="button"
                    onClick={() => setError('Password reset is not enabled in demo mode.')}
                    className="font-medium text-brand hover:underline"
                  >
                    {t.forgot}
                  </button>
                </div>

                {error && <p className="rounded-lg bg-high-bg px-3 py-2 text-xs text-high">{error}</p>}

                <Button type="submit" disabled={loading} className="mt-1 w-full">
                  {loading ? t.signingIn : t.signIn}
                </Button>
              </form>

              <p className="mt-6 text-center text-xs text-ink-2">
                {t.noAccount}{' '}
                <button type="button" onClick={() => switchMode('register')} className="font-semibold text-brand hover:underline">
                  {t.createAccount}
                </button>
              </p>
            </>
          ) : (
            <>
              <h1 className="text-[26px] font-semibold text-ink">{t.createTitle}</h1>
              <p className="mt-1.5 text-[13px] text-ink-2">{t.registerSub}</p>

              <form onSubmit={handleRegister} className="mt-7 flex flex-col gap-4">
                <label className="flex flex-col gap-1.5">
                  <span className="text-xs font-medium text-ink">{t.fullName}</span>
                  <input
                    className={fieldCls}
                    value={regForm.name}
                    onChange={(e) => setRegForm({ ...regForm, name: e.target.value })}
                    placeholder="Alex Morgan"
                    required
                  />
                </label>

                <label className="flex flex-col gap-1.5">
                  <span className="text-xs font-medium text-ink">Email Address</span>
                  <input
                    type="email"
                    className={fieldCls}
                    value={regForm.email}
                    onChange={(e) => setRegForm({ ...regForm, email: e.target.value })}
                    placeholder="Email"
                    required
                  />
                </label>

                <div className="grid grid-cols-2 gap-3">
                  <label className="flex flex-col gap-1.5">
                    <span className="text-xs font-medium text-ink">Password</span>
                    <input
                      type="password"
                      className={fieldCls}
                      value={regForm.password}
                      onChange={(e) => setRegForm({ ...regForm, password: e.target.value })}
                      placeholder="Min. 6 chars"
                      required
                    />
                  </label>
                  <label className="flex flex-col gap-1.5">
                    <span className="text-xs font-medium text-ink">Confirm Password</span>
                    <input
                      type="password"
                      className={fieldCls}
                      value={regForm.confirmPassword}
                      onChange={(e) => setRegForm({ ...regForm, confirmPassword: e.target.value })}
                      placeholder="Repeat password"
                      required
                    />
                  </label>
                </div>

                <label className="flex cursor-pointer items-center gap-2 text-xs text-ink-2">
                  <input
                    type="checkbox"
                    checked={regForm.terms}
                    onChange={(e) => setRegForm({ ...regForm, terms: e.target.checked })}
                    className="size-3.5 accent-brand"
                  />
                  I agree to the <span className="font-medium text-brand">Terms and Conditions</span>
                </label>

                {error && <p className="rounded-lg bg-high-bg px-3 py-2 text-xs text-high">{error}</p>}
                {success && <p className="rounded-lg bg-done-bg px-3 py-2 text-xs text-done">{success}</p>}

                <Button type="submit" disabled={loading} className="mt-1 w-full">
                  {loading ? 'Creating account…' : 'Create Account'}
                </Button>
              </form>

              <p className="mt-6 text-center text-xs text-ink-2">
                Already have an account?{' '}
                <button type="button" onClick={() => switchMode('login')} className="font-semibold text-brand hover:underline">
                  Sign In
                </button>
              </p>
            </>
          )}
        </div>
      </div>

      {/* Right: Branded Promotional Panel */}
      <div className="hidden w-[48%] flex-col justify-between bg-brand p-12 text-white lg:flex">
        <div className="flex items-center gap-2.5">
          <div className="flex size-8 items-center justify-center rounded-[9px] bg-white/15">
            <img src={icons.logoBook} alt="" className="size-[19px]" />
          </div>
          <span className="text-lg font-medium">Studyplan</span>
        </div>

        <div className="max-w-[420px]">
          <p className="text-xs font-semibold tracking-wider text-white/75 uppercase">{t.promoTag}</p>
          <h2 className="mt-3 text-[28px] leading-snug font-semibold">
            {t.promoTitle}
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-white/80">
            {t.promoDesc}
          </p>
        </div>

        <p className="text-xs text-white/60">Studyplan · Student Academic Task Management</p>
      </div>
    </div>
  );
}
