import { useState } from 'react';

function ImageUploadBox() {
  const [selectedFile, setSelectedFile] = useState(null);
  const [isDragging, setIsDragging] = useState(false);
  const [error, setError] = useState('');

  function chooseFile(file) {
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setSelectedFile(null);
      setError('Choose an image file.');
      return;
    }

    setSelectedFile(file);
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
      {error && <p className="file-upload-error" role="alert">{error}</p>}
    </div>
  );
}

export default ImageUploadBox;