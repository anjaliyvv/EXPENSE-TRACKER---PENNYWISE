import { useState, type FormEvent } from 'react';
import { useAuth } from '../auth/AuthContext';
import { authMessage } from '../auth/messages';

type Mode = 'in' | 'up' | 'reset';
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const TITLES: Record<Mode, string> = { in: 'Welcome back', up: 'Create your account', reset: 'Reset your password' };

export default function AuthScreen() {
  const { signIn, signUp, google, reset } = useAuth();
  const [mode, setMode] = useState<Mode>('in');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [pw, setPw] = useState('');
  const [err, setErr] = useState<Record<string, string>>({});
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);

  const switchTo = (m: Mode) => { setMode(m); setErr({}); setNote(''); };
  async function run(fn: () => Promise<void>) {
    setBusy(true); setNote('');
    try { await fn(); } catch (e) { setErr({ form: authMessage(e) }); } finally { setBusy(false); }
  }
  function submit(e: FormEvent) {
    e.preventDefault();
    const v: Record<string, string> = {};
    if (mode === 'up' && !name.trim()) v.name = 'Enter your name.';
    if (!EMAIL.test(email.trim())) v.email = 'Enter a valid email address.';
    if (mode !== 'reset' && pw.length < 6) v.pw = 'Password must be at least 6 characters.';
    setErr(v);
    if (Object.keys(v).length) return;
    void run(async () => {
      if (mode === 'in') await signIn(email.trim(), pw);
      else if (mode === 'up') await signUp(name.trim(), email.trim(), pw);
      else { await reset(email.trim()); setNote('If an account exists for that email, a reset link is on its way.'); }
    });
  }

  return (
    <div className="au">
      <div className="c">
        <div className="brand"><b>₹</b>Pennywise</div>
        <h1>{TITLES[mode]}</h1>
        <p className="s">{mode === 'reset' ? 'We’ll email you a link to choose a new password.' : 'Your transactions and budgets stay private to your account.'}</p>
        {err.form && <div className="fe" role="alert">{err.form}</div>}
        {note && <div className="ok" role="status">{note}</div>}
        <form className="f" onSubmit={submit} noValidate>
          {mode === 'up' && (
            <label>Name<input value={name} onChange={(e) => setName(e.target.value)} maxLength={30} autoComplete="name" />
              <span className="er">{err.name}</span></label>
          )}
          <label>Email<input type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" />
            <span className="er">{err.email}</span></label>
          {mode !== 'reset' && (
            <label>Password<input type="password" value={pw} onChange={(e) => setPw(e.target.value)} autoComplete={mode === 'in' ? 'current-password' : 'new-password'} />
              <span className="er">{err.pw}</span></label>
          )}
          <button className="btn p" disabled={busy}>{busy ? 'Please wait…' : mode === 'in' ? 'Sign in' : mode === 'up' ? 'Create account' : 'Send reset link'}</button>
        </form>
        {mode !== 'reset' && (
          <>
            <div className="or">or</div>
            <button className="btn" disabled={busy} onClick={() => void run(google)}>Continue with Google</button>
          </>
        )}
        <div className="alt">
          {mode === 'in' && <><button className="lk" onClick={() => switchTo('up')}>Create an account</button><button className="lk" onClick={() => switchTo('reset')}>Forgot password?</button></>}
          {mode !== 'in' && <button className="lk" onClick={() => switchTo('in')}>Back to sign in</button>}
        </div>
      </div>
    </div>
  );
}
