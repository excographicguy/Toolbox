import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, expect, test, vi } from 'vitest';
import FormTestPage from './FormTestPage';
import { uploadResourceImage } from '../uploadResourceImage';

const supabaseMocks = vi.hoisted(() => ({
  getUser: vi.fn(),
  from: vi.fn(),
  insert: vi.fn(),
}));

vi.mock('../supabaseClient', () => ({
  supabase: {
    auth: { getUser: supabaseMocks.getUser },
    from: supabaseMocks.from,
  },
}));

vi.mock('../uploadResourceImage', () => ({
  createResourceImagePath: vi.fn(() => 'resource-123/image.png'),
  uploadResourceImage: vi.fn(),
}));

beforeEach(() => {
  vi.stubGlobal('crypto', { randomUUID: vi.fn(() => 'resource-123') });
  vi.stubGlobal('URL', {
    createObjectURL: vi.fn(() => 'blob:local-image-preview'),
    revokeObjectURL: vi.fn(),
  });
  supabaseMocks.getUser.mockResolvedValue({
    data: { user: { id: 'user-123' } },
    error: null,
  });
  supabaseMocks.from.mockImplementation(() => ({ insert: supabaseMocks.insert }));
  supabaseMocks.insert.mockResolvedValue({ error: null });
  uploadResourceImage.mockResolvedValue({
    path: 'resource-123/image.png',
    publicUrl:
      'https://example.supabase.co/storage/v1/object/public/resource-images/resource-123/image.png',
  });
});

test('creates the resource with its image path, then uploads the image', async () => {
  const image = new File(['image data'], 'photo.png', { type: 'image/png' });
  render(<FormTestPage />);

  fireEvent.change(screen.getByLabelText(/resource name/i), {
    target: { value: 'Test resource' },
  });
  fireEvent.change(screen.getByLabelText(/description/i), {
    target: { value: 'A resource for testing' },
  });
  fireEvent.change(screen.getByLabelText(/resource url/i), {
    target: { value: 'https://example.com/resource' },
  });
  fireEvent.click(screen.getByLabelText('Placeholder tag 1'));
  fireEvent.change(screen.getByLabelText(/drop an image here/i), {
    target: { files: [image] },
  });
  fireEvent.click(screen.getByRole('button', { name: /submit resource/i }));

  await screen.findByText('Storage path: resource-123/image.png');
  expect(supabaseMocks.insert).toHaveBeenCalledWith({
    id: 'resource-123',
    creator_ids: ['user-123'],
    name: 'Test resource',
    description: 'A resource for testing',
    image_path: 'resource-123/image.png',
    url: 'https://example.com/resource',
    tags: ['Placeholder tag 1'],
  });
  expect(uploadResourceImage).toHaveBeenCalledWith(image, 'resource-123/image.png');
});
