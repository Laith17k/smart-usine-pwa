import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.tsx'
import './index.css'
import { Toaster } from 'react-hot-toast'
import { ThemeProvider } from './context/ThemeContext'
import { TranslationProvider } from './context/TranslationContext'

// Service Worker Registration
import { registerSW } from 'virtual:pwa-register'

const updateSW = registerSW({
    onNeedRefresh() {
        if (confirm('New content available. Reload?')) {
            updateSW(true)
        }
    }
})

ReactDOM.createRoot(document.getElementById('root')!).render(
    <React.StrictMode>
        <ThemeProvider>
            <TranslationProvider>
                <App />
                <Toaster
                    position="top-right"
                    toastOptions={{
                        className: 'dark:bg-slate-800 dark:text-white bg-white text-slate-800',
                        style: {
                            borderRadius: '10px',
                            background: '#334155',
                            color: '#fff',
                        },
                    }}
                />
            </TranslationProvider>
        </ThemeProvider>
    </React.StrictMode>,
)
