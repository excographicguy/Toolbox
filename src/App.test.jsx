import { afterEach, expect, test } from 'vitest';
import { render, screen } from '@testing-library/react';
import App from './App';

afterEach(() => {
  window.history.replaceState({}, '', '/');
});

// Check that the expected submission controls are available to users.
test('renders the resource submission form on its route', () => {
  window.history.replaceState({}, '', '/form');
  render(<App />);
  expect(screen.getByRole('heading', { name: /add a resource/i })).toBeDefined();
  expect(screen.getByLabelText(/resource name/i)).toBeDefined();
  expect(screen.getByLabelText(/description/i)).toBeDefined();
  const imageInput = screen.getByLabelText(/drop an image here/i);
  expect(imageInput.type).toBe('file');
  expect(imageInput.accept).toBe('image/*');
  expect(screen.getByLabelText(/resource url/i)).toBeDefined();
});
