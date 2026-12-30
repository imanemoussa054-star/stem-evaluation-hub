import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import EvaluationApp from './evaluation/EvaluationApp.tsx';
import './index.css';

createRoot(document.getElementById('root')!).render(window.location.pathname.replace(/\/+$/, '') === '/evaluations' ? <EvaluationApp /> : <App />);
