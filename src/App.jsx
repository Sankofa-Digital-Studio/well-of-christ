import PathTrail from './PathTrail'
import Dashboard from './components/layout/dashboard';
import { AppProvider } from './context/app-provider';
import { useApp } from './context/app-context';

function Manual({thread,study}) {
  const {lang, setLang,activeLessonId,setActiveLessonId} = useApp();
  return (
    <>
      <PathTrail label="Bible Manual" href="#manual" detail={activeLessonId?'Lesson 1':null} onParent={()=>{setActiveLessonId(null);window.scrollTo(0,0)}}/>
      {activeLessonId?<a className="backStudy" href="#kingsmen">Return to {study}</a>:thread}
      {!activeLessonId&&<section className="manual-intro" aria-labelledby="manual-heading">
        <div className="hero">
          <span className="kicker">Teaching library  /  John 4:14</span>
          <h1 id="manual-heading">Bible Manual</h1>
          <p>Begin with the Well and the Cistern. Read how Jesus describes the water that becomes a spring within us.</p>
          <div className="row">
            <button className="action" onClick={()=>{setActiveLessonId('vis1');window.scrollTo(0,0)}}>Read the lesson</button>
            <a className="study-action" href="#well">Study the Architecture of the Well</a>
          </div>
        </div>
        <button className="manual-language" type="button" onClick={() => setLang(lang === 'en' ? 'st' : 'en')}>
          {lang === 'en' ? 'Sesotho controls' : 'English controls'}
        </button>
      </section>}
      <Dashboard />
    </>
  );
}

export default function App(props) {
  return <AppProvider><Manual {...props} /></AppProvider>;
}
