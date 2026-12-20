import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './theme.css'
import App from './App.jsx'
import { BrowserRouter } from 'react-router-dom'
import { APP_NAME } from './brand'
import './theme.css'
import './ui.css'

document.title = APP_NAME

createRoot(document.getElementById('root')).render(
<StrictMode>
  <BrowserRouter>
    <App />
  </BrowserRouter>
</StrictMode>,
)