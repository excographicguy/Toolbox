import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, expect, test, vi } from 'vitest';
import AuthStatus from './AuthStatus';

const authMocks = vi.hoisted(() => ({
  getSession: vi.fn(),
  onAuthStateChange: vi.fn(),
  signOut: vi.fn(),
}));

// Keep auth state and sign-out tests independent of the live Supabase project.
vi.mock('./supabaseClient', () => ({
  supabase: {
    auth: authMocks,
  },
}));

beforeEach(() => {
  authMocks.getSession.mockReset();
  authMocks.onAuthStateChange.mockReset();
  authMocks.signOut.mockReset();
  authMocks.getSession.mockResolvedValue({
    data: { session: null },
    error: null,
  });
  authMocks.onAuthStateChange.mockReturnValue({
    data: { subscription: { unsubscribe: vi.fn() } },
  });
});

test('shows the signed-in user and signs out', async () => {
  authMocks.getSession.mockResolvedValue({
    data: { session: { user: { email: 'person@example.com' } } },
    error: null,
  });
  authMocks.signOut.mockResolvedValue({ error: null });
  render(<AuthStatus />);

  expect(await screen.findByText(/signed in as/i)).toBeDefined();
  expect(screen.getByText('person@example.com')).toBeDefined();
  fireEvent.click(screen.getByRole('button', { name: /sign out/i }));

  expect(await screen.findByText(/you are signed out/i)).toBeDefined();
  expect(authMocks.signOut).toHaveBeenCalledOnce();
});

test('shows sign-in navigation when signed out', async () => {
  render(<AuthStatus />);

  expect(await screen.findByText(/you are signed out/i)).toBeDefined();
  expect(screen.getByRole('link', { name: /sign in/i }).getAttribute('href')).toBe('/login');

  fireEvent.click(screen.getByRole('button', { name: /hide account status/i }));
  expect(screen.queryByText(/you are signed out/i)).toBeNull();
  fireEvent.click(screen.getByRole('button', { name: /show account status/i }));
  expect(screen.getByText(/you are signed out/i)).toBeDefined();
});
