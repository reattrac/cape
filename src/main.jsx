import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App';
import { PlatformProvider } from './lib/platform';
import './index.css';
ReactDOM.createRoot(document.getElementById('root')).render(<React.StrictMode><BrowserRouter><PlatformProvider><App /></PlatformProvider></BrowserRouter></React.StrictMode>);

import './platform-base.css';
import './platform-theme.css';
import './enhancements.css';
