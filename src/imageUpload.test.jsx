import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, expect, test, vi } from 'vitest';
import ImageUploadBox from './imageUpload';

const storageMocks = vi.hoisted(() => ({
  from: vi.fn(),
  upload: vi.fn(),
  getPublicUrl: vi.fn(),
}));

vi.mock('./supabaseClient', () => ({
  supabase: {
    storage: {
      from: storageMocks.from.mockImplementation(() => ({
        upload: storageMocks.upload,
        getPublicUrl: storageMocks.getPublicUrl,
      })),
    },
  },
}));

beforeEach(() => {
  storageMocks.from.mockClear();
  storageMocks.upload.mockReset();
  storageMocks.getPublicUrl.mockReset();
});

test('uploads a selected image to Supabase Storage and shows its public URL', async () => {
  const image = new File(['image data'], 'photo.png', { type: 'image/png' });
  storageMocks.upload.mockResolvedValue({
    data: { path: 'image-id.png' },
    error: null,
  });
  storageMocks.getPublicUrl.mockReturnValue({
    data: { publicUrl: 'https://example.supabase.co/storage/v1/object/public/image-uploads/image-id.png' },
  });

  render(<ImageUploadBox />);
  fireEvent.change(screen.getByLabelText(/drop an image here/i), {
    target: { files: [image] },
  });
  fireEvent.click(screen.getByRole('button', { name: /upload image/i }));

  await screen.findByRole('link', { name: /view uploaded image/i });
  expect(storageMocks.from).toHaveBeenCalledWith('resource-images');
  expect(storageMocks.upload).toHaveBeenCalledWith(
    expect.stringMatching(/\.png$/),
    image,
    expect.objectContaining({ contentType: 'image/png', upsert: false }),
  );
  await waitFor(() => {
    expect(storageMocks.getPublicUrl).toHaveBeenCalledWith('image-id.png');
  });
});
