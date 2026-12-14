import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, expect, test, vi } from 'vitest';
import FormTestPage from '../FormPage';
import { uploadResourceImage } from '../../uploadResourceImage';

const supabaseMocks = vi.hoisted(() => ({
  getUser: vi.fn(),
  from: vi.fn(),
  insert: vi.fn(),
  resourceId: '123e4567-e89b-12d3-a456-426614174000',
  userId: '987e6543-e21b-34d3-a456-426614174000',
}));

const navigationMocks = vi.hoisted(() => ({
  navigateTo: vi.fn(),
}));

vi.mock('../../supabaseClient', () => ({
  supabase: {
    auth: { getUser: supabaseMocks.getUser },
    from: supabaseMocks.from,
  },
}));

vi.mock('../../uploadResourceImage', () => ({
  createResourceImagePath: vi.fn(() => `${supabaseMocks.resourceId}/image.png`),
  uploadResourceImage: vi.fn(),
}));

vi.mock('../../navigation', () => navigationMocks);

beforeEach(() => {
  navigationMocks.navigateTo.mockReset();
  vi.stubGlobal('crypto', { randomUUID: vi.fn(() => supabaseMocks.resourceId) });
  vi.stubGlobal('URL', {
    createObjectURL: vi.fn(() => 'blob:local-image-preview'),
    revokeObjectURL: vi.fn(),
  });
  supabaseMocks.getUser.mockResolvedValue({
    data: { user: { id: supabaseMocks.userId } },
    error: null,
  });
  supabaseMocks.from.mockImplementation(() => ({ insert: supabaseMocks.insert }));
  supabaseMocks.insert.mockResolvedValue({ error: null });
  uploadResourceImage.mockResolvedValue({
    path: `${supabaseMocks.resourceId}/image.png`,
    publicUrl:
      `https://example.supabase.co/storage/v1/object/public/resource-images/${supabaseMocks.resourceId}/image.png`,
  });
});

function fillAndSubmitForm() {
  // Select tags out of order so the saved order can be verified.
  const image = new File(['image data'], 'photo.png', { type: 'image/png' });
  fireEvent.change(screen.getByLabelText(/resource name/i), {
    target: { value: 'Test resource' },
  });
  fireEvent.change(screen.getByLabelText(/description/i), {
    target: { value: 'A resource for testing' },
  });
  fireEvent.change(screen.getByLabelText(/resource url/i), {
    target: { value: 'https://example.com/resource' },
  });
  fireEvent.click(screen.getByLabelText('Technical'));
  fireEvent.click(screen.getByLabelText('Coding'));
  fireEvent.change(screen.getByLabelText(/drop an image here/i), {
    target: { files: [image] },
  });
  fireEvent.click(screen.getByRole('button', { name: /submit resource/i }));
  return image;
}

test('creates a schema-compatible resource and redirects after upload', async () => {
  render(<FormTestPage />);
  const image = fillAndSubmitForm();

  await screen.findByText('Submitted Resource!');
  expect(supabaseMocks.insert).toHaveBeenCalledWith({
    id: supabaseMocks.resourceId,
    name: 'Test resource',
    description: 'A resource for testing',
    image_path: `${supabaseMocks.resourceId}/image.png`,
    url: 'https://example.com/resource',
    tags: ['Coding', 'Technical'],
  });
  expect(uploadResourceImage).toHaveBeenCalledWith(
    image,
    `${supabaseMocks.resourceId}/image.png`,
  );
  expect(navigationMocks.navigateTo).toHaveBeenCalledWith('/');
});

test('does not redirect if the image upload fails', async () => {
  uploadResourceImage.mockRejectedValue(new Error('Image upload failed'));
  render(<FormTestPage />);
  fillAndSubmitForm();

  expect((await screen.findByRole('alert')).textContent).toContain(
    'Image upload failed',
  );
  expect(navigationMocks.navigateTo).not.toHaveBeenCalled();
});
