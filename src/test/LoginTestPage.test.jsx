import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, expect, test, vi } from 'vitest';
import LoginTestPage from './LoginTestPage';

const authMocks = vi.hoisted(() => ({
  signInWithPassword: vi.fn(),
}));

vi.mock('../supabaseClient', () => ({
  supabase: {
    auth: authMocks,
  },
}));

beforeEach(() => {
  authMocks.signInWithPassword.mockReset();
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

  await screen.findByRole('status');
  expect(authMocks.signInWithPassword).toHaveBeenCalledWith({
    email: 'person@example.com',
    password: 'password123',
  });
  expect(screen.getByRole('status').textContent).toContain(
    'Signed in as person@example.com.',
  );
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
});
