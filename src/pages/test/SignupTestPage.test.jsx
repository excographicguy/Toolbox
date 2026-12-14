import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, expect, test, vi } from 'vitest';
import SignupTestPage from '../SignupPage';

const authMocks = vi.hoisted(() => ({
  signUp: vi.fn(),
}));

const navigationMocks = vi.hoisted(() => ({
  navigateTo: vi.fn(),
}));

// Keep signup assertions isolated from the network and browser navigation.
vi.mock('../../supabaseClient', () => ({
  supabase: {
    auth: authMocks,
  },
}));

vi.mock('../../navigation', () => navigationMocks);

beforeEach(() => {
  authMocks.signUp.mockReset();
  navigationMocks.navigateTo.mockReset();
});

test('creates an account with matching passwords', async () => {
  authMocks.signUp.mockResolvedValue({
    data: { session: null },
    error: null,
  });
  render(<SignupTestPage />);

  fireEvent.change(screen.getByLabelText(/public display name/i), {
    target: { value: 'New Person' },
  });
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

  await waitFor(() => {
    expect(navigationMocks.navigateTo).toHaveBeenCalledWith('/?signup=success');
  });
  expect(authMocks.signUp).toHaveBeenCalledWith({
    email: 'new@example.com',
    password: 'password123',
    options: { data: { display_name: 'New Person' } },
  });
});

test('defaults the public display name to the email local part', () => {
  render(<SignupTestPage />);

  fireEvent.change(screen.getByLabelText(/^email$/i), {
    target: { value: 'sample.person@example.com' },
  });

  expect(screen.getByLabelText(/public display name/i).value).toBe(
    'sample.person',
  );
});

test('shows an error when passwords do not match', () => {
  render(<SignupTestPage />);

  fireEvent.change(screen.getByLabelText(/public display name/i), {
    target: { value: 'New Person' },
  });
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
  expect(navigationMocks.navigateTo).not.toHaveBeenCalled();
});
