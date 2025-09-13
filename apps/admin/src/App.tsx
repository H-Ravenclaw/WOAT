import { HashRouter } from 'react-router-dom'
import { ErrorBoundary } from '@/components/ui/ErrorBoundary'
import { AppRouter } from '@/router'
import { RouteListener } from '@shared'

function App() {
  return (
    <ErrorBoundary>
      <HashRouter
        future={{
          v7_startTransition: true,
          v7_relativeSplatPath: true,
        }}
      >
        <RouteListener />
        <AppRouter />
      </HashRouter>
    </ErrorBoundary>
  )
}

export default App
