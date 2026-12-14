import { useState } from 'react';
import ImageUploadBox from '../imageUpload';
import { supabase } from '../supabaseClient';
import {
  createResourceImagePath,
  uploadResourceImage,
} from '../uploadResourceImage';
import { navigateTo } from '../navigation';
import './AuthTest.css';

const availableTags = [
  'Tutorial',
  'Coding',
  'Joke',
  'Experimental',
  'Technical',
  'Cat',
  'Graphic Design',
  'Music',
  'Drawing',
];

function FormTestPage() {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [url, setUrl] = useState('');
  const [imageFile, setImageFile] = useState(null);
  const [selectedTags, setSelectedTags] = useState([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);

  function toggleTag(tag) {
    setSelectedTags((currentTags) =>
      currentTags.includes(tag)
        ? currentTags.filter((currentTag) => currentTag !== tag)
        : [...currentTags, tag],
    );
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    setSubmitted(false);

    if (!imageFile) {
      setError('Choose an image before submitting the resource.');
      return;
    }

    setIsSubmitting(true);

    try {
      if (!supabase) {
        throw new Error(
          'Supabase is not configured. Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY.',
        );
      }

      const { data, error: userError } = await supabase.auth.getUser();
      if (userError) throw new Error(userError.message);
      if (!data.user?.id) {
        throw new Error('Sign in before submitting a resource.');
      }

      const resourceId = crypto.randomUUID();
      const resourceImagePath = createResourceImagePath(imageFile, resourceId);
      const { error: insertError } = await supabase.from('resources').insert({
        id: resourceId,
        name,
        description,
        image_path: resourceImagePath,
        url,
        tags: [...selectedTags].sort((left, right) => left.localeCompare(right)),
      });

      if (insertError) throw new Error(insertError.message);

      await uploadResourceImage(
        imageFile,
        resourceImagePath,
      );
      setSubmitted(true);
      navigateTo('/');
    } catch (submissionError) {
      setError(
        submissionError instanceof Error
          ? submissionError.message
          : 'An unexpected error occurred while submitting the resource.',
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main className="resource-form-page">
      <section className="resource-form-shell" aria-labelledby="resource-form-title">
        <a className="resource-form-back" href="/">Back to home</a>
        <header className="resource-form-header">
          <h1 id="resource-form-title">Add a resource</h1>
          <p>Share a useful resource with the Toolbox community.</p>
        </header>

        <form className="resource-form" onSubmit={handleSubmit}>
          <div className="resource-form-field">
            <label htmlFor="resource-name">Resource name</label>
            <input
              id="resource-name"
              name="name"
              type="text"
              value={name}
              onChange={(event) => setName(event.target.value)}
              required
            />
          </div>

          <div className="resource-form-field">
            <label htmlFor="resource-description">Description</label>
            <textarea
              id="resource-description"
              name="description"
              rows="4"
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              required
            />
          </div>

          <div className="resource-form-field">
            <label htmlFor="resource-url">Resource URL</label>
            <input
              id="resource-url"
              name="url"
              type="url"
              value={url}
              onChange={(event) => setUrl(event.target.value)}
              placeholder="https://example.com"
              required
            />
          </div>

          <fieldset className="resource-form-tags">
            <legend>Available tags</legend>
            <p>Select any tags that apply.</p>
            <div className="resource-form-tag-list">
              {availableTags.map((tag) => (
                <label key={tag}>
                  <input
                    type="checkbox"
                    checked={selectedTags.includes(tag)}
                    onChange={() => toggleTag(tag)}
                  />
                  {tag}
                </label>
              ))}
            </div>
          </fieldset>

          <div className="resource-form-image">
            <ImageUploadBox onFileChange={setImageFile} />
          </div>

          <button
            className="resource-form-submit"
            type="submit"
            disabled={isSubmitting}
          >
            {isSubmitting ? 'Submitting...' : 'Submit resource'}
          </button>
        </form>

        {error && <p className="resource-form-message error" role="alert">{error}</p>}
        {submitted && (
          <p className="resource-form-message success" role="status">
            Submitted Resource!
          </p>
        )}
      </section>
    </main>
  );
}

export default FormTestPage;