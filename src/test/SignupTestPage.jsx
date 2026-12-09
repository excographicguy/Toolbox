import { useState } from 'react';
import './AuthTest.css';
import { supabase } from '../supabaseClient';

function SignupTestPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  async function submitSignup(event) {
    event.preventDefault();
    setError('');
    setSuccess('');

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

      const { data, error: signUpError } = await supabase.auth.signUp({
        email,
        password,
      });

      if (signUpError) throw new Error(signUpError.message);

      setSuccess(
        data.session
          ? 'Account created successfully.'
          : 'Account created. Check your email to confirm your account.',
      );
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
          <label htmlFor="signup-email">Email</label>
          <input
            id="signup-email"
            name="email"
            type="text"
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
        {success && (
          <p className="login-test-message success" role="status">{success}</p>
        )}
      </section>
    </main>
  );
}

export default SignupTestPage;
