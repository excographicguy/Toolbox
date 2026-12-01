import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, expect, test, vi } from 'vitest';
import FormTestPage from './FormTestPage';
import { uploadResourceImage } from '../uploadResourceImage';

const supabaseMocks = vi.hoisted(() => ({
  getUser: vi.fn(),
  from: vi.fn(),
  insert: vi.fn(),
  select: vi.fn(),
  single: vi.fn(),
  update: vi.fn(),
  eq: vi.fn(),
  creatorEq: vi.fn(),
}));

vi.mock('./supabaseClient', () => ({
  supabase: {
    auth: { getUser: supabaseMocks.getUser },
    from: supabaseMocks.from,
  },
}));

vi.mock('./uploadResourceImage', () => ({
  uploadResourceImage: vi.fn(),
}));

beforeEach(() => {
  vi.stubGlobal('URL', {
    createObjectURL: vi.fn(() => 'blob:local-image-preview'),
    revokeObjectURL: vi.fn(),
  });
  supabaseMocks.getUser.mockResolvedValue({
    data: { user: { id: 'user-123' } },
    error: null,
  });
  supabaseMocks.from.mockImplementation(() => ({
    insert: supabaseMocks.insert,
    update: supabaseMocks.update,
  }));
  supabaseMocks.insert.mockReturnValue({ select: supabaseMocks.select });
  supabaseMocks.select.mockReturnValue({ single: supabaseMocks.single });
  supabaseMocks.single.mockResolvedValue({
    data: { id: 'resource-123' },
    error: null,
  });
  supabaseMocks.update.mockReturnValue({ eq: supabaseMocks.eq });
  supabaseMocks.eq.mockReturnValue({ eq: supabaseMocks.creatorEq });
  supabaseMocks.creatorEq.mockResolvedValue({ error: null });
  uploadResourceImage.mockResolvedValue({
    path: 'resource-123/image.png',
    publicUrl:
      'https://example.supabase.co/storage/v1/object/public/resource-images/resource-123/image.png',
  });
});

test('creates the resource, uploads its image, then saves the image path', async () => {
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
  fireEvent.change(screen.getByLabelText(/drop an image here/i), {
    target: { files: [image] },
  });
  fireEvent.click(screen.getByRole('button', { name: /submit resource/i }));

  await screen.findByText('Storage path: resource-123/image.png');
  expect(supabaseMocks.insert).toHaveBeenCalledWith({
    creator_id: 'user-123',
    name: 'Test resource',
    description: 'A resource for testing',
    image_path: null,
    url: 'https://example.com/resource',
  });
  expect(uploadResourceImage).toHaveBeenCalledWith(image, 'resource-123');
  expect(supabaseMocks.update).toHaveBeenCalledWith({
    image_path: 'resource-123/image.png',
  });
  expect(supabaseMocks.eq).toHaveBeenCalledWith('id', 'resource-123');
  expect(supabaseMocks.creatorEq).toHaveBeenCalledWith('creator_id', 'user-123');
});
