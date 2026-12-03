import './App.css';
import ImageUploadBox from './imageUpload';

function App() {
  if (window.location.pathname === '/form-test') {
    return <FormTestPage />;
  }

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

  return (
    <div className="App">

      <div className="navBar">
        <img className="mainIcon" src="/icons/toolboxlogo.png" alt="logo" />
        <div className="tabIcons">
          <img className="icon"src="/icons/house.svg" alt="house" />
          <img className="icon"src="/icons/heart.svg" alt="heart" />
        </div>
        <img className="gearIcon" src="/icons/gear.svg" alt="gear" />
      </div>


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
        </div>
      </div>
    </div>
  );
}

export default App;
