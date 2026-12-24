import { useEffect, useState } from 'react';
import { ArrowRight, CheckCircle2, LockKeyhole, Mail, UserRound, X } from 'lucide-react';
import { isSupabaseConfigured, supabase } from '../lib/supabase';

export default function AccountModal({ onClose }) {
  const [mode, setMode] = useState('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [user, setUser] = useState(null);

  useEffect(() => {
    if (!supabase) return undefined;
    supabase.auth.getSession().then(({ data }) => setUser(data.session?.user ?? null));
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => setUser(session?.user ?? null));
    return () => subscription.unsubscribe();
  }, []);

  const submit = async event => {
    event.preventDefault();
    setBusy(true); setError(''); setMessage('');
    try {
      if (mode === 'signup') {
        const { data, error: authError } = await supabase.auth.signUp({
          email, password, options: { data: { full_name: name.trim() } }
        });
        if (authError) throw authError;
        if (data.session) setMessage('Your Horizon account is ready.');
        else setMessage('Check your email for a verification link to finish creating your account.');
      } else if (mode === 'signin') {
        const { error: authError } = await supabase.auth.signInWithPassword({ email, password });
        if (authError) throw authError;
        setMessage('You are signed in.');
      } else {
        const { error: authError } = await supabase.auth.resetPasswordForEmail(email, {
          redirectTo: window.location.origin
        });
        if (authError) throw authError;
        setMessage('If an account exists for that address, a password recovery email is on its way.');
      }
    } catch (err) {
      setError(err.message || 'Something went wrong. Please try again.');
    } finally { setBusy(false); }
  };

  const signOut = async () => {
    setBusy(true); setError('');
    const { error: authError } = await supabase.auth.signOut();
    if (authError) setError(authError.message);
    else setMessage('You have signed out.');
    setBusy(false);
  };

  return <div className="account-overlay" role="presentation" onMouseDown={event => { if (event.target === event.currentTarget) onClose(); }}>
    <section className="account-modal" role="dialog" aria-modal="true" aria-labelledby="account-title">
      <button className="modal-close" onClick={onClose} aria-label="Close account dialog"><X/></button>
      <div className="eyebrow"><span/> YOUR HORIZON</div>
      <h2 id="account-title">{user ? 'Welcome, ' + (user.user_metadata?.full_name || 'traveller') + '.' : mode === 'signup' ? 'A journey of your own.' : mode === 'recovery' ? 'Find your way back.' : 'Welcome back.'}</h2>
      <p className="account-intro">{user ? 'Your account is securely connected.' : 'Sign in to keep your travel details together across your devices.'}</p>
      {!isSupabaseConfigured ? <div className="account-setup"><LockKeyhole size={24}/><strong>Secure accounts are being configured.</strong><p>Connect a Supabase project by adding VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to your local environment and deployment settings. No password is collected until the secure service is configured.</p></div>
      : user ? <div className="account-profile"><div className="account-avatar"><UserRound/></div><strong>{user.user_metadata?.full_name || 'Horizon traveller'}</strong><span>{user.email}</span><span className="account-verified">{user.email_confirmed_at ? 'Email verified' : 'Email verification pending'}</span><button className="primary-action" onClick={signOut} disabled={busy}>{busy ? 'Signing out…' : 'Sign out'}</button></div>
      : <form className="account-form" onSubmit={submit}>
        {mode === 'signup' && <label>FULL NAME<input required autoComplete="name" value={name} onChange={e=>setName(e.target.value)} placeholder="Your name"/></label>}
        <label>EMAIL ADDRESS<input required type="email" autoComplete="email" value={email} onChange={e=>setEmail(e.target.value)} placeholder="you@example.com"/></label>
        {mode !== 'recovery' && <label>PASSWORD<input required type="password" minLength={mode==='signup'?8:1} autoComplete={mode==='signup'?'new-password':'current-password'} value={password} onChange={e=>setPassword(e.target.value)} placeholder={mode==='signup'?'At least 8 characters':'Your password'}/></label>}
        {error && <p className="account-error" role="alert">{error}</p>}
        {message && <p className="account-message" role="status"><CheckCircle2 size={16}/>{message}</p>}
        <button className="primary-action" type="submit" disabled={busy}>{busy ? 'Please wait…' : mode==='signup' ? 'Create account' : mode==='recovery' ? 'Send recovery email' : 'Sign in'} <ArrowRight size={16}/></button>
        <div className="account-links">
          {mode==='signin' && <button type="button" onClick={()=>{setMode('recovery');setError('');setMessage('');}}>Forgot password?</button>}
          <button type="button" onClick={()=>{setMode(mode==='signup'?'signin':'signup');setError('');setMessage('');}}>{mode==='signup'?'Already have an account? Sign in':'New to Horizon? Create an account'}</button>
        </div>
      </form>}
      <p className="account-privacy"><LockKeyhole size={12}/> Your credentials are handled by Supabase authentication.</p>
    </section>
  </div>;
}
