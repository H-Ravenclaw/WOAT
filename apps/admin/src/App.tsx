import { BrowserRouter } from 'react-router-dom'
import { ErrorBoundary } from '@/components/ui/ErrorBoundary'
import { AppRouter } from '@/router'
import { RouteListener } from '@/router/RouteListener'

function App() {
  return (
    <ErrorBoundary>
      <BrowserRouter
        future={{
          v7_startTransition: true,
          v7_relativeSplatPath: true,
        }}
      >
        <RouteListener />
        <AppRouter />
      </BrowserRouter>
    </ErrorBoundary>
  )
}

export default App
