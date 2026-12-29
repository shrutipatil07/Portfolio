import { LazyMotion, MotionConfig, domAnimation } from 'motion/react'
import { BrowserRouter, Route, Routes } from 'react-router-dom'
import { ErrorBoundary } from './components/common/ErrorBoundary'
import { ScrollToTop } from './components/common/ScrollToTop'
import { About } from './pages/About'
import { Contact } from './pages/Contact'
import { Education } from './pages/Education'
import { Experience } from './pages/Experience'
import { Home } from './pages/Home'
import { NotFound } from './pages/NotFound'
import { Projects } from './pages/Projects'
import { Resume } from './pages/Resume'
import { Skills } from './pages/Skills'

function App() {
  return (
    <ErrorBoundary>
      <LazyMotion features={domAnimation}>
        <MotionConfig reducedMotion="user">
          <BrowserRouter>
            <ScrollToTop />
            <Routes>
              <Route element={<Home />} path="/" />
              <Route element={<About />} path="/about" />
              <Route element={<Skills />} path="/skills" />
              <Route element={<Projects />} path="/projects" />
              <Route element={<Education />} path="/education" />
              <Route element={<Experience />} path="/experience" />
              <Route element={<Resume />} path="/resume" />
              <Route element={<Contact />} path="/contact" />
              <Route element={<NotFound />} path="*" />
            </Routes>
          </BrowserRouter>
        </MotionConfig>
      </LazyMotion>
    </ErrorBoundary>
  )
}

export default App
