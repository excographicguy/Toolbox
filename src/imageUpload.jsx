import { useState } from 'react';
import { supabase } from './supabaseClient';

const imageTypes = {
  'image/avif': 'avif',
  'image/gif': 'gif',
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
};
const maxFileSize = 10 * 1024 * 1024;
const bucketName = 'resource-images';

function ImageUploadBox() {
  const [selectedFile, setSelectedFile] = useState(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState('');
  const [uploadedImageUrl, setUploadedImageUrl] = useState('');

  function chooseFile(file) {
    if (!file) return;

    if (!imageTypes[file.type]) {
      setSelectedFile(null);
      setUploadedImageUrl('');
      setError('Choose a PNG, JPEG, GIF, WebP, or AVIF image.');
      return;
    }

    if (file.size > maxFileSize) {
      setSelectedFile(null);
      setUploadedImageUrl('');
      setError('Choose an image smaller than 10 MB.');
      return;
    }

    setSelectedFile(file);
    setUploadedImageUrl('');
    setError('');
  }

  async function handleUpload() {
    if (!selectedFile) return;

    if (!supabase) {
      setError(
        'Supabase is not configured. Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY.',
      );
      return;
    }

    setIsUploading(true);
    setError('');

    try {
      const filePath = `${crypto.randomUUID()}.${imageTypes[selectedFile.type]}`;
      const { data, error: uploadError } = await supabase.storage
        .from(bucketName)
        .upload(filePath, selectedFile, {
          cacheControl: '3600',
          contentType: selectedFile.type,
          upsert: false,
        });

      if (uploadError) {
        setError(uploadError.message);
        return;
      }

      const { data: publicUrlData } = supabase.storage
        .from(bucketName)
        .getPublicUrl(data.path);
      setUploadedImageUrl(publicUrlData.publicUrl);
    } catch (uploadError) {
      setError(
        uploadError instanceof Error
          ? uploadError.message
          : 'An unexpected error occurred while uploading the image.',
      );
    } finally {
      setIsUploading(false);
    }
  }

  function handleDrop(event) {
    event.preventDefault();
    setIsDragging(false);
    chooseFile(event.dataTransfer.files[0]);
  }

  return (
    <div
      className={`file-upload-box${isDragging ? ' is-dragging' : ''}`}
      onDragOver={(event) => {
        event.preventDefault();
        setIsDragging(true);
      }}
      onDragLeave={() => setIsDragging(false)}
      onDrop={handleDrop}
    >
      <label className="file-upload-label" htmlFor="image-upload">
        <span className="file-upload-icon" aria-hidden="true">↑</span>
        <span>
          <strong>Drop an image here</strong> or click to browse
        </span>
        <span className="file-upload-hint">Image files only</span>
        <input
          id="image-upload"
          type="file"
          accept="image/*"
          onChange={(event) => chooseFile(event.target.files[0])}
        />
      </label>
      {selectedFile && (
        <p className="file-upload-selection" aria-live="polite">
          Selected: {selectedFile.name}
        </p>
      )}
      {selectedFile && (
        <button
          className="file-upload-button"
          type="button"
          onClick={handleUpload}
          disabled={isUploading}
        >
          {isUploading ? 'Uploading...' : 'Upload image'}
        </button>
      )}
      {error && <p className="file-upload-error" role="alert">{error}</p>}
      {uploadedImageUrl && (
        <div className="file-upload-result" aria-live="polite">
          <img src={uploadedImageUrl} alt={`Uploaded ${selectedFile.name}`} />
          <a href={uploadedImageUrl} target="_blank" rel="noreferrer">
            View uploaded image
          </a>
        </div>
      )}
    </div>
  );
}

export default ImageUploadBox;