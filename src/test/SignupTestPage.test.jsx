import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, expect, test, vi } from 'vitest';
import SignupTestPage from './SignupTestPage';

const authMocks = vi.hoisted(() => ({
  signUp: vi.fn(),
}));

vi.mock('../supabaseClient', () => ({
  supabase: {
    auth: authMocks,
  },
}));

beforeEach(() => {
  authMocks.signUp.mockReset();
});

test('creates an account with matching passwords', async () => {
  authMocks.signUp.mockResolvedValue({
    data: { session: { access_token: 'test-token' } },
    error: null,
  });
  render(<SignupTestPage />);

  fireEvent.change(screen.getByLabelText(/^email$/i), {
    target: { value: 'new@example.com' },
  });
  fireEvent.change(screen.getByLabelText(/^password$/i), {
    target: { value: 'password123' },
  });
  fireEvent.change(screen.getByLabelText(/confirm password/i), {
    target: { value: 'password123' },
  });
  fireEvent.click(screen.getByRole('button', { name: /sign up/i }));

  await screen.findByRole('status');
  expect(authMocks.signUp).toHaveBeenCalledWith({
    email: 'new@example.com',
    password: 'password123',
  });
  expect(screen.getByRole('status').textContent).toContain(
    'Account created successfully.',
  );
});

test('shows an error when passwords do not match', () => {
  render(<SignupTestPage />);

  fireEvent.change(screen.getByLabelText(/^email$/i), {
    target: { value: 'new@example.com' },
  });
  fireEvent.change(screen.getByLabelText(/^password$/i), {
    target: { value: 'password123' },
  });
  fireEvent.change(screen.getByLabelText(/confirm password/i), {
    target: { value: 'different' },
  });
  fireEvent.click(screen.getByRole('button', { name: /sign up/i }));

  expect(screen.getByRole('alert').textContent).toContain(
    'Passwords do not match.',
  );
  expect(authMocks.signUp).not.toHaveBeenCalled();
});
