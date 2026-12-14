import './App.css';
import AuthStatus from './AuthStatus';
import FormTestPage from './test/FormTestPage';
import LoginTestPage from './test/LoginTestPage';
import SignupTestPage from './test/SignupTestPage';
import { useEffect, useState } from 'react';
import { supabase } from './supabaseClient';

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
        .select('id, name, description, image_path, url, tags, created_at')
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
          <img className="icon" src="/icons/house.svg" alt="house" />
        </a>
        <a href="/favorites">
          <img className="icon" src="/icons/heart.svg" alt="heart" />
        </a>
        <a href="/login">
          <img className="iconUser" src="/icons/person.svg" alt="user" />
        </a>
        <a href="/add">
          <img className="iconPlus" src="/icons/plus.svg" alt="add" />
        </a>
      </div>
      <a href="/settings">
        <img className="gearIcon" src="/icons/gear.svg" alt="gear" />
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
          <a href="/form-test">
            Open image upload form test
          </a>
          <a href="/login">
            Log in
          </a>
          <a href="/signup">
            Sign up
          </a>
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
      {navBar}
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
