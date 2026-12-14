import { useState } from 'react';
import './AuthTest.css';
import { navigateTo } from '../navigation';
import { supabase } from '../supabaseClient';

function SignupTestPage() {
  const [displayName, setDisplayName] = useState(null);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  async function submitSignup(event) {
    event.preventDefault();
    setError('');

    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setIsSubmitting(true);

    try {
      if (!supabase) {
        throw new Error(
          'Supabase is not configured. Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY.',
        );
      }

      const { error: signUpError } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            display_name: (displayName ?? email.split('@')[0]).trim(),
          },
        },
      });

      if (signUpError) throw new Error(signUpError.message);

      navigateTo('/login?signup=success');
    } catch (submissionError) {
      setError(
        submissionError instanceof Error
          ? submissionError.message
          : 'An unexpected error occurred while creating your account.',
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main className="login-test-page">
      <section className="login-test-shell" aria-labelledby="signup-test-title">
        <a className="login-test-back" href="/">Back to home</a>

        <header className="login-test-header">
          <div className="login-test-mark" aria-hidden="true">T</div>
          <h1 id="signup-test-title">Create account</h1>
          <p>Sign up to start using your Toolbox account.</p>
        </header>

        <form className="login-test-form" onSubmit={submitSignup}>
          <label htmlFor="signup-display-name">Public display name</label>
          <input
            id="signup-display-name"
            name="displayName"
            type="text"
            autoComplete="nickname"
            value={displayName ?? email.split('@')[0]}
            onChange={(event) => setDisplayName(event.target.value)}
            maxLength="40"
            required
          />

          <label htmlFor="signup-email">Email</label>
          <input
            id="signup-email"
            name="email"
            type="email"
            autoComplete="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="you@example.com"
            required
          />

          <label htmlFor="signup-password">Password</label>
          <input
            id="signup-password"
            name="password"
            type="password"
            autoComplete="new-password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            placeholder="Create a password"
            minLength="6"
            required
          />

          <label htmlFor="signup-confirm-password">Confirm password</label>
          <input
            id="signup-confirm-password"
            name="confirmPassword"
            type="password"
            autoComplete="new-password"
            value={confirmPassword}
            onChange={(event) => setConfirmPassword(event.target.value)}
            placeholder="Repeat your password"
            minLength="6"
            required
          />

          <button className="login-test-submit" type="submit" disabled={isSubmitting}>
            {isSubmitting ? 'Creating account...' : 'Sign up'}
          </button>
        </form>

        {error && (
          <p className="login-test-message error" role="alert">{error}</p>
        )}
        <p>
          Already have an account? <a href="/login">Sign in</a>
        </p>
      </section>
    </main>
  );
}

export default SignupTestPage;
