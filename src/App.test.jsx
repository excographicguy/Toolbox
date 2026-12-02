import { expect, test } from 'vitest';
import { render, screen } from '@testing-library/react';
import App from './App';

test('renders the website submission form', () => {
  render(<App />);
  expect(screen.getByRole('heading', { name: /submit a website/i })).toBeDefined();
  expect(screen.getByLabelText(/website name/i)).toBeDefined();
  expect(screen.getByLabelText(/description/i)).toBeDefined();
  const imageInput = screen.getByLabelText(/image file/i);
  expect(imageInput.type).toBe('file');
  expect(imageInput.accept).toBe('image/*');
  expect(screen.getByLabelText(/website url/i)).toBeDefined();
});
