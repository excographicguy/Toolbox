import { useEffect, useState } from 'react';
import { supabase } from './supabaseClient';
import './AuthStatus.css';

function AuthStatus() {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSigningOut, setIsSigningOut] = useState(false);
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!supabase) {
      setIsLoading(false);
      return undefined;
    }

    let isMounted = true;
    let receivedAuthEvent = false;
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      receivedAuthEvent = true;
      setUser(session?.user || null);
      setIsLoading(false);
      setError('');
    });

    supabase.auth.getSession()
      .then(({ data, error: sessionError }) => {
        if (!isMounted || receivedAuthEvent) return;
        if (sessionError) {
          setError(sessionError.message);
        } else {
          setUser(data.session?.user || null);
        }
        setIsLoading(false);
      })
      .catch((sessionError) => {
        if (!isMounted || receivedAuthEvent) return;
        setError(
          sessionError instanceof Error
            ? sessionError.message
            : 'Could not check your sign-in status.',
        );
        setIsLoading(false);
      });

    return () => {
      isMounted = false;
      subscription.unsubscribe();
    };
  }, []);

  async function handleSignOut() {
    if (!supabase) return;

    setError('');
    setIsSigningOut(true);
    try {
      const { error: signOutError } = await supabase.auth.signOut();
      if (signOutError) throw new Error(signOutError.message);
      setUser(null);
    } catch (signOutError) {
      setError(
        signOutError instanceof Error
          ? signOutError.message
          : 'Could not sign out.',
      );
    } finally {
      setIsSigningOut(false);
    }
  }

  return (
    <aside
      className={`auth-status${isCollapsed ? ' is-collapsed' : ''}`}
      aria-label="Account status"
    >
      <button
        className="auth-status-toggle"
        type="button"
        aria-label={isCollapsed ? 'Show account status' : 'Hide account status'}
        aria-expanded={!isCollapsed}
        aria-controls="auth-status-panel"
        onClick={() => setIsCollapsed((collapsed) => !collapsed)}
      >
        <span aria-hidden="true">{isCollapsed ? '›' : '‹'}</span>
      </button>
      {!isCollapsed && (
        <div className="auth-status-panel" id="auth-status-panel">
          {!supabase ? (
            <p role="alert">Supabase auth is not configured.</p>
          ) : isLoading ? (
            <p role="status">Checking sign-in status...</p>
          ) : user ? (
            <div className="auth-status-signed-in">
              <p role="status">
                Signed in as <strong>{user.email || 'your account'}</strong>
              </p>
              <button type="button" onClick={handleSignOut} disabled={isSigningOut}>
                {isSigningOut ? 'Signing out...' : 'Sign out'}
              </button>
            </div>
          ) : (
            <div className="auth-status-signed-out">
              <p role="status">You are signed out.</p>
              <a href="/login">Sign in</a>
            </div>
          )}
          {error && <p className="auth-status-error" role="alert">{error}</p>}
        </div>
      )}
    </aside>
  );
}

export default AuthStatus;
