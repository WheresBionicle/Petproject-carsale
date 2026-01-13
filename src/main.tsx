import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.tsx'
import { Provider } from 'react-redux'
import store from './redux-toolkit/store.ts'
import { ConfigProvider } from 'antd'
import ruRU from 'antd/locale/ru_RU'


ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <Provider store={store}>
      <ConfigProvider locale={ruRU}>
      <App />
      </ConfigProvider>
    </Provider>
  </React.StrictMode>,
)
