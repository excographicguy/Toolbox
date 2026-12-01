import './App.css';
import FormTestPage from './test/FormTestPage';

function App() {
  if (window.location.pathname === '/form-test') {
    return <FormTestPage />;
  }

  var card = (
    <div className="card">
      <div className="cardBackground">
        <div className="cardBackground">
          <div className="cardImage"></div>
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
        <img className="icon" src="/icons/gear-fill.svg" alt="gear" />
        <img className="icon"src="/icons/heart-fill.svg" alt="gear" />
        <h1>c</h1>
        <h1>d</h1>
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
