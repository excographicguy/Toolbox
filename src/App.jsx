import './App.css';
import AuthStatus from './AuthStatus';
import FormTestPage from './pages/FormPage';
import LoginTestPage from './pages/LoginPage';
import SignupTestPage from './pages/SignupPage';
import { useEffect, useState } from 'react';
import { supabase } from './supabaseClient';

/**
 * settings page section where a signed-in user can edit their display name shown on the resource cards they submit.
 */
function ProfileSettingsPage() {
  const [displayName, setDisplayName] = useState('');
  const [userId, setUserId] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  // Load the current user's profile once, when the page mounts
  useEffect(() => {
    // Guards against setting state after unmount (e.g. user navigates away mid-request)
    let isMounted = true;

    async function loadProfile() {
      try {
        if (!supabase) {
          throw new Error('Supabase is not configured.');
        }

        // Ask Supabase Auth who is currently signed in
        const { data: { user }, error: userError } = await supabase.auth.getUser();
        if (userError) throw new Error(userError.message);
        if (!user) throw new Error('Sign in to manage your public display name.');

        // Fetch only the display name from the user's row in `profiles`
        const { data, error: profileError } = await supabase
          .from('profiles')
          .select('display_name')
          .eq('id', user.id)
          .single();

        if (profileError) throw new Error(profileError.message);
        if (!isMounted) return;

        setUserId(user.id);
        setDisplayName(data.display_name);
      } catch (loadError) {
        if (isMounted) {
          // Normalize to a string so the UI always has something readable to show
          setError(
            loadError instanceof Error
              ? loadError.message
              : 'Could not load your profile.',
          );
        }
      } finally {
        if (isMounted) setIsLoading(false);
      }
    }

    loadProfile();
    // Cleanup: mark unmounted so pending async work doesn't update state
    return () => {
      isMounted = false;
    };
  }, []);

  // Validate and save the new display name
  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    setMessage('');

    // Client-side validation
    const trimmedDisplayName = displayName.trim();
    if (!trimmedDisplayName || trimmedDisplayName.length > 40) {
      setError('Enter a display name between 1 and 40 characters.');
      return;
    }
    if (!supabase) {
      setError('Supabase is not configured.');
      return;
    }

    setIsSaving(true); // disables the button to prevent double submits
    try {
      const { error: updateError } = await supabase
        .from('profiles')
        .update({ display_name: trimmedDisplayName })
        .eq('id', userId);

      if (updateError) throw new Error(updateError.message);

      setDisplayName(trimmedDisplayName);
      setMessage('Your public display name has been saved.');
    } catch (saveError) {
      setError(
        saveError instanceof Error
          ? saveError.message
          : 'Could not save your display name.',
      );
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <section className="profile-settings" aria-labelledby="profile-settings-title">
      <h1 id="profile-settings-title">Public profile</h1>
      <p>This name appears on cards for resources you submit. Your email stays private.</p>
      {/* Three states: loading -> signed-in form -> signed-out/error message */}
      {isLoading ? (
        <p role="status">Loading your profile...</p>
      ) : userId ? (
        <form className="profile-settings-form" onSubmit={handleSubmit}>
          <label htmlFor="profile-display-name">Display name</label>
          <input
            id="profile-display-name"
            type="text"
            autoComplete="nickname"
            maxLength="40"
            value={displayName}
            onChange={(event) => setDisplayName(event.target.value)}
            required
          />
          <button type="submit" disabled={isSaving}>
            {isSaving ? 'Saving...' : 'Save display name'}
          </button>
          {/* role="alert" / "status" lets screen readers announce feedback */}
          {error && <p role="alert">{error}</p>}
          {message && <p role="status">{message}</p>}
        </form>
      ) : (
        // No userId: either not signed in or load failed; error explains which
        <p role="alert">{error}</p>
      )}
    </section>
  );
}

/**
 * Root component. Handles simple pathname-based routing (no router library)
 * and renders the resource gallery, nav bar, and page shells.
 */
function App() {
  const [resources, setResources] = useState([]);
  const [error, setError] = useState('');

  // Fetch all resources once on mount, newest first
  useEffect(() => {
    async function loadResources() {
      if (!supabase) {
        setError('Supabase is not configured.');
        return;
      }

      const { data, error } = await supabase
        .from('resources')
        // `uploader:profiles!resources_creator_id_fkey(...)` joins the profiles
        // table via the creator_id foreign key and aliases it as `uploader`,
        // so we can show who submitted each resource
        .select(
          'id, name, description, image_path, url, tags, created_at, uploader:profiles!resources_creator_id_fkey(display_name)',
        )
        .order('created_at', { ascending: false });

      if (error) {
        setError(error.message);
        return;
      }

      setResources(data);
    }

    loadResources();
  }, []);
  
  // var card = (
  //   <div className="card">
  //       <div className="cardBackground">
  //         <div className="cardImage"></div>
  //         <p>application name</p>
  //       </div>
  //   </div>
  // );

  // Grid of resource cards; each card links out to the resource's URL
  var titleCardRow = (
    <div className="resource-grid">
      {error && <p role="alert">{error}</p>}
      {resources.map((resource) => {
        // Build the public url for the image stored in the Supabase storage bucket
        const imageUrl = supabase.storage
          .from('resource-images')
          .getPublicUrl(resource.image_path).data.publicUrl;

        return (
          <a className="card" key={resource.id} href={resource.url}>
            <div className="resource-card-image-frame">
              <img src={imageUrl} alt={`${resource.name} preview`} />
            </div>
            <h2>{resource.name}</h2>
            {/* Falls back to a default label if the uploader has no profile name */}
            <p className="resource-card-uploader">
              Uploaded by {resource.uploader?.display_name || 'Community member'}
            </p>
            <p>{resource.description}</p>
            {/* Only render the tag list if tags is a non-empty array */}
            {Array.isArray(resource.tags) && resource.tags.length > 0 && (
              <ul className="resource-card-tags" aria-label="Tags">
                {resource.tags.map((tag, index) => (
                  // Index is included in the key in case a tag is duplicated
                  <li className="resource-card-tag" key={`${tag}-${index}`}>
                    {tag}
                  </li>
                ))}
              </ul>
            )}
          </a>
        );
      })}
    </div>
  );

  // Top navigation: logo, main tabs, and settings gear
  var navBar = (
    <div className="navBar">
      <img className="mainIcon" src="/icons/toolboxlogo.png" alt="logo" />
      <div className="tabIcons">
        <a href="/home">
          <img className="icon" src="/icons/house.svg" alt="home" />
        </a>
        <a href="/favorites">
          <img className="icon" src="/icons/heart.svg" alt="favorites" />
        </a>
        <a href="/form">
          <img className="plusIcon" src="/icons/plus.svg" alt="submit resource" />
        </a>
        <a href="/login">
          <img className="icon" src="/icons/person.svg" alt="login" />
        </a>
      </div>
      <a href="/settings">
        <img className="gearIcon" src="/icons/gear.svg" alt="settings" />
      </a>
    </div>
  )

  // --- Page layouts (assembled from the pieces above) ---

  // Home: auth status, nav, and the resource grid
  var mainPage = (
    <div className="App">
      <AuthStatus />
      {navBar}

      <div className="content">
        <div className="content2">
          <div className="titleCards">
            {titleCardRow}
          </div>
        </div>
      </div>
    </div>
  );

  // Favorites: placeholder, only the nav bar for now
  var favoritesPage = (
    <div className="App">
      {navBar}
    </div>

  );

  // Settings: hosts the profile/display-name editor
  var settingsPage = (
    <div className="App">
      <AuthStatus />
      {navBar}
      <div className="content">
        <div className="content2">
          <ProfileSettingsPage />
        </div>
      </div>
    </div>

  );

  // --- Manual routing based on the current URL path ---
  if (window.location.pathname === '/form') {
    return (
      <>
        <AuthStatus />
        <FormTestPage />
      </>
    );
  }
  // '/login-test' and '/signup-test' are kept as aliases for the test pages
  if (window.location.pathname === '/login' || window.location.pathname === '/login-test') {
    return (
      <>
        <AuthStatus />
        <LoginTestPage />
      </>
    );
  }
  if (window.location.pathname === '/signup' || window.location.pathname === '/signup-test') {
    return (
      <>
        <AuthStatus />
        <SignupTestPage />
      </>
    );
  }
  if (window.location.pathname === '/' || window.location.pathname === '/home') {
    return (
      <>
        {mainPage}
      </>
    );
  }
  if (window.location.pathname === '/favorites') {
    return (
      <>
        {favoritesPage}
      </>
    );
  }
  if (window.location.pathname === '/settings') {
    return (
      <>
        {settingsPage}
      </>
    );
  }
}

export default App;