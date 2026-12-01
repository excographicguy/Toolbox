import { useEffect, useState } from 'react';

const imageTypes = {
  'image/avif': 'avif',
  'image/gif': 'gif',
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
};
const maxFileSize = 10 * 1024 * 1024;

function ImageUploadBox({ onFileChange }) {
  const [selectedFile, setSelectedFile] = useState(null);
  const [isDragging, setIsDragging] = useState(false);
  const [error, setError] = useState('');
  const [previewUrl, setPreviewUrl] = useState('');

  useEffect(() => {
    if (!selectedFile) {
      setPreviewUrl('');
      return undefined;
    }

    const objectUrl = URL.createObjectURL(selectedFile);
    setPreviewUrl(objectUrl);
    return () => URL.revokeObjectURL(objectUrl);
  }, [selectedFile]);

  function chooseFile(file) {
    if (!file) return;

    if (!imageTypes[file.type]) {
      setSelectedFile(null);
      onFileChange?.(null);
      setError('Choose a PNG, JPEG, GIF, WebP, or AVIF image.');
      return;
    }

    if (file.size > maxFileSize) {
      setSelectedFile(null);
      onFileChange?.(null);
      setError('Choose an image smaller than 10 MB.');
      return;
    }

    setSelectedFile(file);
    onFileChange?.(file);
    setError('');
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
      {previewUrl && (
        <div className="file-upload-preview" aria-live="polite">
          <img src={previewUrl} alt={`Preview of ${selectedFile.name}`} />
          <span>Preview before upload</span>
        </div>
      )}
      {error && <p className="file-upload-error" role="alert">{error}</p>}
    </div>
  );
}

export default ImageUploadBox;