import Dashboard from './components/layout/dashboard';
import { AppProvider } from './context/app-provider';
import { useApp } from './context/app-context';

function Manual() {
  const {lang, setLang} = useApp();
  return (
    <>
      <section className="manual-intro" aria-labelledby="manual-heading">
        <div className="hero">
          <span className="kicker">The study collection · 02</span>
          <h1 id="manual-heading">Kingdom Manual</h1>
          <p>Start with the foundations, then choose a study zone. Take the themes you notice into the Neural Map.</p>
          <div className="row">
            <a className="study-action" href="#map">Explore the Neural Map</a>
            <a className="study-action" href="#well">Study the Architecture of the Well</a>
          </div>
        </div>
        <button className="manual-language" type="button" onClick={() => setLang(lang === 'en' ? 'st' : 'en')}>
          {lang === 'en' ? 'Read lessons in Sesotho' : 'Read lessons in English'}
        </button>
      </section>
      <Dashboard />
    </>
  );
}

export default function App() {
  return <AppProvider><Manual /></AppProvider>;
}
