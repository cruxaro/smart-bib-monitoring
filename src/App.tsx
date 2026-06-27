import { BrowserRouter } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import { AppRoutes } from './routes'
import { useSimulation } from './hooks/useSimulation'

function AppContent() {
  useSimulation()
  return <AppRoutes />
}

function App() {
  return (
    <BrowserRouter>
      <AppContent />
      <Toaster
        position="top-center"
        toastOptions={{
          duration: 2500,
          style: {
            borderRadius: '10px',
            background: '#18181B',
            color: '#FAFAFA',
            fontSize: '14px',
          },
          success: {
            iconTheme: {
              primary: '#C32026',
              secondary: '#FAFAFA',
            },
          },
        }}
      />
    </BrowserRouter>
  )
}

export default App
