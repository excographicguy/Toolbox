import { useState } from 'react';
import './AuthTest.css';
import { supabase } from '../supabaseClient';

function LoginTestPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    setSuccess('');
    setIsSubmitting(true);

    try {
      if (!supabase) {
        throw new Error(
          'Supabase is not configured. Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY.',
        );
      }

      const { data, error: signInError } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (signInError) throw new Error(signInError.message);

      setSuccess(
        data.user
          ? `Signed in as ${data.user.email || email}.`
          : 'Signed in successfully.',
      );
    } catch (submissionError) {
      setError(
        submissionError instanceof Error
          ? submissionError.message
          : 'An unexpected error occurred while signing in.',
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main className="login-test-page">
      <section className="login-test-shell" aria-labelledby="login-test-title">
        <a className="login-test-back" href="/">Back to home</a>

        <header className="login-test-header">
          <div className="login-test-mark" aria-hidden="true">T</div>
          <h1 id="login-test-title">Welcome back</h1>
          <p>Sign in to continue to your Toolbox account.</p>
        </header>

        <form className="login-test-form" onSubmit={handleSubmit}>
          <label htmlFor="login-email">Email</label>
          <input
            id="login-email"
            name="email"
            type="email"
            autoComplete="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="you@example.com"
            required
          />

          <label htmlFor="login-password">Password</label>
          <input
            id="login-password"
            name="password"
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            placeholder="Enter your password"
            required
          />

          <button className="login-test-submit" type="submit" disabled={isSubmitting}>
            {isSubmitting ? 'Signing in...' : 'Sign in'}
          </button>
        </form>

        {error && (
          <p className="login-test-message error" role="alert">{error}</p>
        )}
        {success && (
          <p className="login-test-message success" role="status">{success}</p>
        )}
      </section>
    </main>
  );
}

export default LoginTestPage;
