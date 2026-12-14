import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, expect, test, vi } from 'vitest';
import LoginTestPage from '../LoginPage';

const authMocks = vi.hoisted(() => ({
  signInWithPassword: vi.fn(),
}));

const navigationMocks = vi.hoisted(() => ({
  navigateTo: vi.fn(),
}));

// Replace auth and navigation calls with controllable test doubles.
vi.mock('../../supabaseClient', () => ({
  supabase: {
    auth: authMocks,
  },
}));

vi.mock('../../navigation', () => navigationMocks);

beforeEach(() => {
  window.history.replaceState({}, '', '/');
  authMocks.signInWithPassword.mockReset();
  navigationMocks.navigateTo.mockReset();
});

test('signs in with the entered email and password', async () => {
  authMocks.signInWithPassword.mockResolvedValue({
    data: { user: { email: 'person@example.com' } },
    error: null,
  });
  render(<LoginTestPage />);

  fireEvent.change(screen.getByLabelText(/email/i), {
    target: { value: 'person@example.com' },
  });
  fireEvent.change(screen.getByLabelText(/password/i), {
    target: { value: 'password123' },
  });
  fireEvent.click(screen.getByRole('button', { name: /sign in/i }));

  await waitFor(() => {
    expect(navigationMocks.navigateTo).toHaveBeenCalledWith('/');
  });
  expect(authMocks.signInWithPassword).toHaveBeenCalledWith({
    email: 'person@example.com',
    password: 'password123',
  });
});

test('shows Supabase sign-in errors', async () => {
  authMocks.signInWithPassword.mockResolvedValue({
    data: { user: null },
    error: { message: 'Invalid login credentials' },
  });
  render(<LoginTestPage />);

  fireEvent.change(screen.getByLabelText(/email/i), {
    target: { value: 'person@example.com' },
  });
  fireEvent.change(screen.getByLabelText(/password/i), {
    target: { value: 'wrong-password' },
  });
  fireEvent.click(screen.getByRole('button', { name: /sign in/i }));

  expect((await screen.findByRole('alert')).textContent).toContain(
    'Invalid login credentials',
  );
  expect(navigationMocks.navigateTo).not.toHaveBeenCalled();
});

test('shows email confirmation guidance after signup redirects to login', () => {
  window.history.replaceState({}, '', '/login?signup=success');
  render(<LoginTestPage />);

  expect(screen.getByRole('status').textContent).toContain(
    'confirm your email before signing in',
  );
});
