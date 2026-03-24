import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App'

// Import existing CSS files from project root (Vite fs.allow covers parent dir)
import '../../style.css'

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
)
