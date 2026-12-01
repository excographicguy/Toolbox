import { useState } from 'react';
import '../App.css';
import ImageUploadBox from '../imageUpload';
import { supabase } from '../supabaseClient';
import { uploadResourceImage } from '../uploadResourceImage';

function FormTestPage() {
  const [resourceName, setResourceName] = useState('');
  const [description, setDescription] = useState('');
  const [url, setUrl] = useState('');
  const [imageFile, setImageFile] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [submittedResource, setSubmittedResource] = useState(null);

  async function handleSubmit(event) {
    event.preventDefault();
    setSubmitError('');
    setIsSubmitting(true);

    let resourceId;

    try {
      if (!supabase) {
        throw new Error(
          'Supabase is not configured. Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY.',
        );
      }

      const { data: userData, error: userError } = await supabase.auth.getUser();
      if (userError) throw new Error(userError.message);
      if (!userData.user) {
        throw new Error('Sign in before submitting a resource.');
      }

      const { data: resource, error: insertError } = await supabase
        .from('resources')
        .insert({
          creator_id: userData.user.id,
          name: resourceName,
          description,
          image_path: null,
          url,
        })
        .select('id')
        .single();

      if (insertError) throw new Error(insertError.message);
      resourceId = resource.id;

      const image = await uploadResourceImage(imageFile, resourceId);

      const { error: updateError } = await supabase
        .from('resources')
        .update({ image_path: image.path })
        .eq('id', resourceId)
        .eq('creator_id', userData.user.id);

      if (updateError) throw new Error(updateError.message);

      setSubmittedResource({
        id: resourceId,
        name: resourceName,
        description,
        url,
        ...image,
      });
    } catch (error) {
      const message = error instanceof Error
        ? error.message
        : 'An unexpected error occurred while submitting the form.';
      setSubmitError(
        resourceId
          ? `Resource ${resourceId} was created, but its image could not be uploaded or saved: ${message}`
          : message,
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main className="form-test-page">
      <a href="/">Back to home</a>
      <section className="form-test-card" aria-labelledby="form-test-title">
        <h1 id="form-test-title">Image upload form test</h1>
        <p>
          Submit a resource with an image. The database creates its ID and
          timestamp; the image is stored under that ID.
        </p>
        <form onSubmit={handleSubmit}>
          <label htmlFor="resource-name">Resource name</label>
          <input
            id="resource-name"
            name="resourceName"
            type="text"
            value={resourceName}
            onChange={(event) => setResourceName(event.target.value)}
            required
          />
          <label htmlFor="resource-description">Description</label>
          <textarea
            id="resource-description"
            name="description"
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            rows="4"
            required
          />
          <label htmlFor="resource-url">Resource URL</label>
          <input
            id="resource-url"
            name="url"
            type="url"
            value={url}
            onChange={(event) => setUrl(event.target.value)}
            required
          />
          <ImageUploadBox onFileChange={setImageFile} />
          <button type="submit" disabled={!imageFile || isSubmitting}>
            {isSubmitting ? 'Submitting...' : 'Submit resource'}
          </button>
        </form>

        {submitError && <p className="form-error" role="alert">{submitError}</p>}
        {submittedResource && (
          <section className="form-test-result" aria-live="polite">
            <h2>{submittedResource.name} uploaded</h2>
            <p>Test resource ID: {submittedResource.id}</p>
            <p>Storage path: {submittedResource.path}</p>
            <p>Description: {submittedResource.description}</p>
            <p>Resource URL: {submittedResource.url}</p>
            <img src={submittedResource.publicUrl} alt={submittedResource.name} />
            <a href={submittedResource.publicUrl} target="_blank" rel="noreferrer">
              Open uploaded image
            </a>
          </section>
        )}
      </section>
    </main>
  );
}

export default FormTestPage;
