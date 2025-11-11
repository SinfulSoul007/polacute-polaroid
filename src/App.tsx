import { Navigate, Route, Routes } from 'react-router-dom'

import { AppHeader } from './components/AppHeader'
import { EditorScreen } from './screens/EditorScreen'
import { SavedScreen } from './screens/SavedScreen'
import { UploadScreen } from './screens/UploadScreen'

function App() {
  return (
    <div className="app-shell bg-mist text-ink">
      <AppHeader />
      <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-8 px-4 py-8 lg:px-8">
        <Routes>
          <Route path="/" element={<UploadScreen />} />
          <Route path="/editor" element={<EditorScreen />} />
          <Route path="/saved" element={<SavedScreen />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
    </div>
  )
}

export default App
