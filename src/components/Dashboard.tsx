import { useEffect, useRef, useState } from 'react';
import type { User } from 'firebase/auth';
import { useAuth } from '../auth/AuthContext';
import { createSaver, loadData } from '../lib/storage';
import { mountPennywise } from '../lib/pennywise-engine';

type Loaded = { data: unknown; warning?: string } | null;

export default function Dashboard({ user }: { user: User }) {
  const host = useRef<HTMLDivElement>(null);
  const { logout } = useAuth();
  const logoutRef = useRef(logout);
  logoutRef.current = logout;
  const [loaded, setLoaded] = useState<Loaded>(null);
  const [warning, setWarning] = useState<string | null>(null);

  useEffect(() => {
    let live = true;
    loadData(user.uid).then((r) => { if (live) { setLoaded(r); setWarning(r.warning ?? null); } });
    return () => { live = false; };
  }, [user.uid]);

  useEffect(() => {
    if (!loaded || !host.current) return;
    const saver = createSaver(user.uid, setWarning);
    const unmount = mountPennywise(host.current, {
      initial: loaded.data,
      persist: saver.save,
      user: { name: user.displayName ?? '', email: user.email ?? '' },
      signOut: () => { void saver.flush().finally(() => logoutRef.current()); },
    });
    return () => { unmount(); void saver.flush(); };
  }, [loaded, user.uid, user.displayName, user.email]);

  if (!loaded) return <div className="au"><p className="s" role="status">Loading your data…</p></div>;
  return (<><div ref={host} />{warning && <div className="pw-warn" role="alert">{warning}</div>}</>);
}
