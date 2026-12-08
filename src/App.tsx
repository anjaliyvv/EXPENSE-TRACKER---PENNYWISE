import { useAuth } from './auth/AuthContext';
import AuthScreen from './components/AuthScreen';
import Dashboard from './components/Dashboard';
import { isFirebaseConfigured } from './lib/firebase';

export default function App() {
  const { user, loading } = useAuth();
  if (!isFirebaseConfigured) {
    return (
      <div className="au"><div className="c">
        <h1>Firebase isn’t configured yet</h1>
        <p className="s">Copy <code>.env.example</code> to <code>.env.local</code>, fill in your Firebase web app values, then restart <code>npm run dev</code>.</p>
      </div></div>
    );
  }
  if (loading) return <div className="au"><p className="s" role="status">Loading…</p></div>;
  return user ? <Dashboard user={user} /> : <AuthScreen />;
}
