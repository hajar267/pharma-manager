import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'

function App() {
  return (
    <Router>
      <div className="min-h-screen bg-background text-foreground p-8">
        <h1 className="text-3xl font-bold underline">
          PharmaManager
        </h1>
        <Routes>
          <Route path="/" element={<div>Dashboard (Coming Soon)</div>} />
          <Route path="/login" element={<div>Login Page (Coming Soon)</div>} />
        </Routes>
      </div>
    </Router>
  )
}

export default App
