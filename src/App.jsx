import './App.css';
import AuthStatus from './AuthStatus';
import FormTestPage from './test/FormTestPage';
import LoginTestPage from './test/LoginTestPage';
import SignupTestPage from './test/SignupTestPage';
import { useEffect, useState } from 'react';
import { supabase } from './supabaseClient';

function ProfileSettingsPage() {
  const [displayName, setDisplayName] = useState('');
  const [userId, setUserId] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  useEffect(() => {
    let isMounted = true;

    async function loadProfile() {
      try {
        if (!supabase) {
          throw new Error('Supabase is not configured.');
        }

        const { data: { user }, error: userError } = await supabase.auth.getUser();
        if (userError) throw new Error(userError.message);
        if (!user) throw new Error('Sign in to manage your public display name.');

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
    return () => {
      isMounted = false;
    };
  }, []);

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    setMessage('');

    const trimmedDisplayName = displayName.trim();
    if (!trimmedDisplayName || trimmedDisplayName.length > 40) {
      setError('Enter a display name between 1 and 40 characters.');
      return;
    }
    if (!supabase) {
      setError('Supabase is not configured.');
      return;
    }

    setIsSaving(true);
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
          {error && <p role="alert">{error}</p>}
          {message && <p role="status">{message}</p>}
        </form>
      ) : (
        <p role="alert">{error}</p>
      )}
    </section>
  );
}

function App() {
  const [resources, setResources] = useState([]);
  const [profileFavorites, setProfileFavorites] = useState([]);
  const [error, setError] = useState('');
  useEffect(() => {
    async function loadResources() {
      if (!supabase) {
        setError('Supabase is not configured.');
        return;
      }

      const { data, error } = await supabase
        .from('resources')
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
  useEffect(() => {
    async function loadProfileFavorites() {
      if (!supabase) {
        setError('Supabase is not configured.');
        return;
      }

      const { data, error } = await supabase
        .from('profile_favorites')
        .select('profile_id, resource_id, created_at')
        .order('created_at', { ascending: false });

      if (error) {
        setError(error.message);
        return;
      }

      setProfileFavorites(data);
    }

    loadProfileFavorites();
  }, []);
  var card = (
    <div className="card">
      <div className="cardBackground">
        <div className="cardBackground">
          <div className="cardImage"></div>
          <p>application name</p>
        </div>
      </div>
    </div>
  );
  var titleCardRow = (
    <div className="resource-grid">
      {error && <p role="alert">{error}</p>}
      {resources.map((resource) => {
        const imageUrl = supabase.storage
          .from('resource-images')
          .getPublicUrl(resource.image_path).data.publicUrl;

        return (
          <a className="card" key={resource.id} href={resource.url}>
            <div className="resource-card-image-frame">
              <img src={imageUrl} alt={`${resource.name} preview`} />
            </div>
            <h2>{resource.name}</h2>
            <p className="resource-card-uploader">
              Uploaded by {resource.uploader?.display_name || 'Community member'}
            </p>
            <p>{resource.description}</p>
          </a>
        );
      })}
    </div>
  );
  var favTitleCardRow = (
    <div className="resource-grid">
      {error && <p role="alert">{error}</p>}
      {profileFavorites.map((fav) => {
        const imageUrl = supabase.storage
          .from('resource-images')
          .getPublicUrl(fav.image_path).data.publicUrl;

        return (
          <a className="card" key={fav.id} href={fav.url}>
            <div className="resource-card-image-frame">
              <img src={imageUrl} alt={`${fav.name} preview`} />
            </div>
            <h2>{fav.name}</h2>
            <p>{fav.description}</p>
          </a>
        );
      })}
    </div>
  );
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
        <a href="/form-test">
          <img className="plusIcon" src="/icons/plus.svg" alt="submit resource" />
        </a>
        <a href="/login">
          {/* <img className="icon" src="/icons/.svg" alt="login" /> */}
          {/* change the svg stuff if you want im just using it from my last year's project */}
          <svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg" className="icon">
            <path d="M12 2C6.48 2 2 6.48 2 12C2 17.52 6.48 22 12 22C17.52 22 22 17.52 22 12C22 6.48 17.52 2 12 2M12 5C13.66 5 15 6.34 15 8C15 9.66 13.66 11 12 11C10.34 11 9 9.66 9 8C9 6.34 10.34 5 12 5M12 19.2C9.5 19.2 7.29 17.92 6 15.98C6.03 13.99 10 12.9 12 12.9C13.99 12.9 17.97 13.99 18 15.98C16.71 17.92 14.5 19.2 12 19.2Z"/>
          </svg>
        </a>
        <a href="/login">
          <img className="iconUser" src="/icons/person.svg" alt="user" />
        </a>
        <a href="/add">
          <img className="iconPlus" src="/icons/plus.svg" alt="add" />
        </a>
      </div>
      <a href="/settings">
        <img className="gearIcon" src="/icons/gear.svg" alt="settings" />
      </a>
    </div>
  )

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

  var favoritesPage = (
    <div className="App">
      {navBar}

      <div className="content">
        <div className="content2">

          <div className="titleCards">
            {favTitleCardRow3}
          </div>
        </div>
      </div>
    </div>
  );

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

  if (window.location.pathname === '/form-test') {
    return (
      <>
        <AuthStatus />
        <FormTestPage />
      </>
    );
  }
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
