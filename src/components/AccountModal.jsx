import { useEffect, useState } from 'react';
import { ArrowRight, CheckCircle2, LockKeyhole, UserRound, X, Pencil, Save } from 'lucide-react';
import { isSupabaseConfigured, supabase } from '../lib/supabase';

const emptyProfile = { full_name: '', phone: '', preferred_currency: 'USD' };

export default function AccountModal({ onClose, onProfileUpdated, initialMode = 'signin' }) {
  const [mode, setMode] = useState(initialMode);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [busy, setBusy] = useState(false);
  const [profileLoading, setProfileLoading] = useState(false);
  const [editingProfile, setEditingProfile] = useState(false);
  const [profile, setProfile] = useState(emptyProfile);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [user, setUser] = useState(null);

  useEffect(() => {
    const closeOnEscape = event => { if (event.key === 'Escape') onClose(); };
    window.addEventListener('keydown', closeOnEscape);
    return () => window.removeEventListener('keydown', closeOnEscape);
  }, [onClose]);

  useEffect(() => {
    if (!supabase) return undefined;
    let active = true;
    supabase.auth.getSession().then(({ data }) => {
      if (active) setUser(data.session?.user ?? null);
    });
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      if (active) {
        setUser(session?.user ?? null);
        if (event === 'PASSWORD_RECOVERY') setMode('update-password');
        setMessage('');
        setError('');
        setEditingProfile(false);
      }
    });
    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    if (!user || !supabase) {
      setProfile(emptyProfile);
      return undefined;
    }
    let active = true;
    setProfileLoading(true);
    supabase.from('profiles')
      .select('full_name, phone, preferred_currency')
      .eq('id', user.id)
      .maybeSingle()
      .then(({ data, error: profileError }) => {
        if (!active) return;
        if (profileError) {
          setError('Your account is signed in, but profile details could not be loaded.');
        } else {
          setProfile({
            full_name: data?.full_name || user.user_metadata?.full_name || '',
            phone: data?.phone || '',
            preferred_currency: data?.preferred_currency || 'USD'
          });
        }
        setProfileLoading(false);
      });
    return () => { active = false; };
  }, [user]);

  const submit = async event => {
    event.preventDefault();
    if (!supabase) return;
    setBusy(true); setError(''); setMessage('');
    try {
      if (mode === 'signup') {
        const { data, error: authError } = await supabase.auth.signUp({
          email, password, options: { data: { full_name: name.trim() } }
        });
        if (authError) throw authError;
        if (data.session) setMessage('Your Horizon account is ready.');
        else setMessage('Check your email for a verification link to finish creating your account.');
      } else if (mode === 'update-password') {
        const { error: authError } = await supabase.auth.updateUser({ password });
        if (authError) throw authError;
        setPassword('');
        setMode('signin');
        setMessage('Your password has been updated successfully.');
      } else if (mode === 'signin') {
        const { error: authError } = await supabase.auth.signInWithPassword({ email, password });
        if (authError) throw authError;
        setMessage('You are signed in.');
      } else {
        const { error: authError } = await supabase.auth.resetPasswordForEmail(email, {
          redirectTo: `${window.location.origin}/account/recovery`
        });
        if (authError) throw authError;
        setMessage('If an account exists for that address, a password recovery email is on its way.');
      }
    } catch (err) {
      setError(err.message || 'Something went wrong. Please try again.');
    } finally { setBusy(false); }
  };

  const saveProfile = async event => {
    event.preventDefault();
    if (!supabase || !user) return;
    setBusy(true); setError(''); setMessage('');
    const updated = {
      id: user.id,
      full_name: profile.full_name.trim(),
      phone: profile.phone.trim() || null,
      preferred_currency: profile.preferred_currency
    };
    const { error: profileError } = await supabase.from('profiles').upsert(updated, { onConflict: 'id' });
    if (profileError) {
      setError(profileError.message || 'Your profile could not be saved. Please try again.');
    } else {
      setProfile({ ...updated, phone: updated.phone || '' });
      onProfileUpdated?.(updated);
      setEditingProfile(false);
      setMessage('Your profile has been updated.');
    }
    setBusy(false);
  };

  const signOut = async () => {
    if (!supabase) return;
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
      <h2 id="account-title">{user ? 'Welcome, ' + (profile.full_name || user.user_metadata?.full_name || 'traveller') + '.' : mode === 'signup' ? 'A journey of your own.' : mode === 'recovery' ? 'Find your way back.' : mode === 'update-password' ? 'Choose a new password.' : 'Welcome back.'}</h2>
      <p className="account-intro">{user ? 'Your account and travel profile are securely connected.' : 'Sign in to keep your travel details together across your devices.'}</p>
      {!isSupabaseConfigured ? <div className="account-setup"><LockKeyhole size={24}/><strong>Secure accounts are being configured.</strong><p>Connect a Supabase project by adding VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to your local environment and deployment settings. No password is collected until the secure service is configured.</p></div>
      : mode === 'update-password' ? <form className="account-form" onSubmit={submit}><label>NEW PASSWORD<input required type="password" minLength={8} autoComplete="new-password" value={password} onChange={e=>setPassword(e.target.value)} placeholder="At least 8 characters"/></label>{error && <p className="account-error" role="alert">{error}</p>}<button className="primary-action" type="submit" disabled={busy}>{busy?'Updating…':'Update password'} <ArrowRight size={16}/></button></form>
      : user ? <div className="account-profile">
        <div className="account-avatar"><UserRound/></div>
        <strong>{profile.full_name || user.user_metadata?.full_name || 'Horizon traveller'}</strong>
        <span>{user.email}</span>
        <span className="account-verified">{user.email_confirmed_at ? 'Email verified' : 'Email verification pending'}</span>
        {profileLoading ? <p className="account-loading">Loading your profile…</p> : editingProfile ? <form className="account-form account-profile-form" onSubmit={saveProfile}>
          <label>FULL NAME<input required autoComplete="name" value={profile.full_name} onChange={e=>setProfile({...profile,full_name:e.target.value})} placeholder="Your name"/></label>
          <label>PHONE NUMBER<input autoComplete="tel" value={profile.phone} onChange={e=>setProfile({...profile,phone:e.target.value})} placeholder="+256…"/></label>
          <label>PREFERRED CURRENCY<select value={profile.preferred_currency} onChange={e=>setProfile({...profile,preferred_currency:e.target.value})}><option value="USD">USD — US Dollar</option><option value="UGX">UGX — Ugandan Shilling</option><option value="EUR">EUR — Euro</option><option value="GBP">GBP — British Pound</option><option value="KES">KES — Kenyan Shilling</option><option value="TZS">TZS — Tanzanian Shilling</option><option value="RWF">RWF — Rwandan Franc</option><option value="ZAR">ZAR — South African Rand</option></select></label><small className="account-profile-hint">Saved to your profile. Demo prices remain in USD until live exchange-rate conversion is connected.</small>
          <button className="primary-action" type="submit" disabled={busy}>{busy ? 'Saving…' : 'Save profile'} <Save size={15}/></button>
          <button className="account-secondary" type="button" onClick={()=>{setEditingProfile(false);setError('');}}>Discard changes</button>
        </form> : <div className="account-profile-actions">
          <div className="account-profile-facts"><span><small>PHONE</small>{profile.phone || 'Not added'}</span><span><small>PREFERRED CURRENCY</small>{profile.preferred_currency || 'USD'}</span></div>
          <button className="primary-action" onClick={()=>{setEditingProfile(true);setMessage('');setError('');}}><Pencil size={15}/> Edit profile</button>
          <button className="account-secondary" onClick={signOut} disabled={busy}>{busy ? 'Signing out…' : 'Sign out'}</button>
        </div>}
        {error && <p className="account-error" role="alert">{error}</p>}
        {message && <p className="account-message" role="status"><CheckCircle2 size={16}/>{message}</p>}
      </div>
      : <form className="account-form" onSubmit={submit}>
        {mode === 'signup' && <label>FULL NAME<input required autoComplete="name" value={name} onChange={e=>setName(e.target.value)} placeholder="Your name"/></label>}
        <label>EMAIL ADDRESS<input required type="email" autoComplete="email" value={email} onChange={e=>setEmail(e.target.value)} placeholder="you@example.com"/></label>
        {mode !== 'recovery' && <label>PASSWORD<input required type="password" minLength={mode==='signup'?8:1} autoComplete={mode==='signup'?'new-password':'current-password'} value={password} onChange={e=>setPassword(e.target.value)} placeholder={mode==='signup'?'At least 8 characters':'Your password'}/></label>}
        {error && <p className="account-error" role="alert">{error}</p>}
        {message && <p className="account-message" role="status"><CheckCircle2 size={16}/>{message}</p>}
        <button className="primary-action" type="submit" disabled={busy}>{busy ? 'Please wait…' : mode==='signup' ? 'Create account' : mode==='recovery' ? 'Send recovery email' : 'Sign in'} <ArrowRight size={16}/></button>
        <div className="account-links">
          {mode==='signin' && <button type="button" onClick={()=>{setMode('recovery');setError('');setMessage('');}}>Forgot password?</button>}
          <button type="button" onClick={()=>{setMode(mode==='signup'?'signin':'signup');setError('');setMessage('');}}> {mode==='signup'?'Already have an account? Sign in':'New to Horizon? Create an account'}</button>
        </div>
      </form>}
      <p className="account-privacy"><LockKeyhole size={12}/> Your credentials are handled by Supabase authentication.</p>
    </section>
  </div>;
}
