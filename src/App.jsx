import './App.css';
import ImageUploadBox from './imageUpload';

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

  return (
    <div className="App">

      <div className="navBar">
        <img className="mainIcon" src="/icons/toolboxlogo.png" alt="logo" />
        <div className="tabIcons">
          <img className="icon" src="/icons/gear-fill.svg" alt="gear" />
          <img className="icon"src="/icons/heart-fill.svg" alt="gear" />

        </div>
      </div>


      <div className="content">
        <div className="content2">

          <div className="titleCards">
            {titleCardRow}
            {titleCardRow}
            {titleCardRow}
          </div>
        </div>
      </div>
     

    </div>
  );
}

export default App;
