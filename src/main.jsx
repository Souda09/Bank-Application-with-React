import React from 'react'
import ReactDOM from 'react-dom/client'
import { Provider } from 'react-redux' // 1. Provider import karein
import { store } from './Store'       // 2. Apna Store import karein (path check kar lein)
import App from './App.jsx'
import './index.css'

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    {/* 3. Poori App ko Provider mein wrap karein */}
    <Provider store={store}>
      <App />
    </Provider>
  </React.StrictMode>,
)