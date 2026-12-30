import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { LockKeyhole } from 'lucide-react';
import AccountModal from './AccountModal.jsx';
import { supabase } from '../lib/supabase';

export default function ProtectedRoute({ children }) {
  const navigate = useNavigate();
  const [state, setState] = useState('checking');

  useEffect(() => {
    if (!supabase) {
      setState('signed-out');
      return undefined;
    }

    let active = true;
    supabase.auth.getUser().then(({ data, error }) => {
      if (active) setState(!error && data?.user ? 'signed-in' : 'signed-out');
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      if (active) setState(session?.user ? 'signed-in' : 'signed-out');
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, []);

  if (state === 'checking') {
    return <main className="auth-route-loading" role="status"><LockKeyhole size={22} /><p>Checking your secure session…</p></main>;
  }

  if (state === 'signed-out') {
    return <AccountModal onClose={() => navigate('/', { replace: true })} />;
  }

  return children;
}
