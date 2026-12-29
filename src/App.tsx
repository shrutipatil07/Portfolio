import { Suspense, lazy } from 'react'
import { LazyMotion, MotionConfig, domAnimation } from 'motion/react'
import { BrowserRouter, Route, Routes } from 'react-router-dom'
import { ErrorBoundary } from './components/common/ErrorBoundary'
import { RouteFallback } from './components/common/RouteFallback'
import { ScrollToTop } from './components/common/ScrollToTop'
import { Home } from './pages/Home'

const About = lazy(() => import('./pages/About').then((m) => ({ default: m.About })))
const Skills = lazy(() => import('./pages/Skills').then((m) => ({ default: m.Skills })))
const Projects = lazy(() => import('./pages/Projects').then((m) => ({ default: m.Projects })))
const Education = lazy(() => import('./pages/Education').then((m) => ({ default: m.Education })))
const Experience = lazy(() => import('./pages/Experience').then((m) => ({ default: m.Experience })))
const Resume = lazy(() => import('./pages/Resume').then((m) => ({ default: m.Resume })))
const Contact = lazy(() => import('./pages/Contact').then((m) => ({ default: m.Contact })))
const NotFound = lazy(() => import('./pages/NotFound').then((m) => ({ default: m.NotFound })))

function App() {
  return (
    <ErrorBoundary>
      <LazyMotion features={domAnimation}>
        <MotionConfig reducedMotion="user">
          <BrowserRouter>
            <ScrollToTop />
            <Suspense fallback={<RouteFallback />}>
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
            </Suspense>
          </BrowserRouter>
        </MotionConfig>
      </LazyMotion>
    </ErrorBoundary>
  )
}

export default App
