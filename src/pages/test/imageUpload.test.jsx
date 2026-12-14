import { useState } from 'react';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, expect, test, vi } from 'vitest';
import ImageUploadBox from '../../imageUpload';
import {
  createResourceImagePath,
  uploadResourceImage,
} from '../../uploadResourceImage';

const storageMocks = vi.hoisted(() => ({
  from: vi.fn(),
  upload: vi.fn(),
  getPublicUrl: vi.fn(),
}));

// Stub Storage so previews and uploads can be tested without network access.
vi.mock('../../supabaseClient', () => ({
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
  vi.stubGlobal('crypto', { randomUUID: vi.fn(() => 'image-id') });
  vi.stubGlobal('URL', {
    createObjectURL: vi.fn(() => 'blob:local-image-preview'),
    revokeObjectURL: vi.fn(),
  });
  storageMocks.from.mockClear();
  storageMocks.upload.mockReset();
  storageMocks.getPublicUrl.mockReset();
});

test('previews the selected image before uploading', async () => {
  const image = new File(['image data'], 'photo.png', { type: 'image/png' });

  render(<ImageUploadBox />);
  fireEvent.change(screen.getByLabelText(/drop an image here/i), {
    target: { files: [image] },
  });

  const preview = await screen.findByRole('img', { name: 'Preview of photo.png' });
  expect(preview.getAttribute('src')).toBe('blob:local-image-preview');
  expect(storageMocks.upload).not.toHaveBeenCalled();
});

test('uploads the selected image when its containing form is submitted', async () => {
  const image = new File(['image data'], 'photo.png', { type: 'image/png' });
  storageMocks.upload.mockResolvedValue({
    data: { path: 'resource-123/image-id.png' },
    error: null,
  });
  storageMocks.getPublicUrl.mockReturnValue({
    data: {
      publicUrl: 'https://example.supabase.co/storage/v1/object/public/resource-images/resource-123/image-id.png',
    },
  });

  function ResourceForm() {
    const [imageFile, setImageFile] = useState(null);
    const [savedImage, setSavedImage] = useState('');

    async function handleSubmit(event) {
      event.preventDefault();
      const imagePath = createResourceImagePath(imageFile, 'resource-123');
      const { publicUrl } = await uploadResourceImage(imageFile, imagePath);
      setSavedImage(publicUrl);
    }

    return (
      <form onSubmit={handleSubmit}>
        <ImageUploadBox onFileChange={setImageFile} />
        <button type="submit">Save resource</button>
        {savedImage && <output>{savedImage}</output>}
      </form>
    );
  }

  render(<ResourceForm />);
  fireEvent.change(screen.getByLabelText(/drop an image here/i), {
    target: { files: [image] },
  });
  expect(storageMocks.upload).not.toHaveBeenCalled();

  fireEvent.click(screen.getByRole('button', { name: /save resource/i }));
  await screen.findByText(
    'https://example.supabase.co/storage/v1/object/public/resource-images/resource-123/image-id.png',
  );
  expect(storageMocks.from).toHaveBeenCalledWith('resource-images');
  expect(storageMocks.upload).toHaveBeenCalledWith(
    expect.stringMatching(/^resource-123\/.*\.png$/),
    image,
    expect.objectContaining({ contentType: 'image/png', upsert: false }),
  );
  await waitFor(() => {
    expect(storageMocks.getPublicUrl).toHaveBeenCalledWith(
      'resource-123/image-id.png',
    );
  });
});
