import React from 'react';
import ReactDOM from 'react-dom/client';
import ReadingRoom from './ReadingRoom.jsx';
import './index.css';
import './kingsmen/style.css';
import './reading-room.css';
import './journey.css';

ReactDOM.createRoot(document.getElementById('study-root')).render(<ReadingRoom />);
if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  navigator.serviceWorker.register('/study-sw.js').catch(()=>console.warn('Offline study unavailable'))
}
