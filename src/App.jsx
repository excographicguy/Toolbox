import './App.css';
import AuthStatus from './AuthStatus';
import FormTestPage from './test/FormTestPage';
import LoginTestPage from './test/LoginTestPage';
import SignupTestPage from './test/SignupTestPage';

function App() {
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
    <div className="titleCardRow">
      {card}
      {card}
      {card}
      {card}
    </div>
  );
  var navBar = (
    <div className="navBar">
        <img className="mainIcon" src="/icons/toolboxlogo.png" alt="logo" />
        <div className="tabIcons">
          <a href="/home">
            <img className="icon"src="/icons/house.svg" alt="house" />
          </a>
          <a href="/favorites">
            <img className="icon"src="/icons/heart.svg" alt="heart" />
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
            {titleCardRow}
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
