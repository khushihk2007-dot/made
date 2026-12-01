import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { ThemeProvider } from './hooks/useTheme'
import { ProjectsProvider } from './hooks/useProjects'
import RootLayout from './layouts/RootLayout'
import HomePage from './pages/HomePage'
import ExplorePage from './pages/ExplorePage'
import CategoryPage from './pages/CategoryPage'
import AboutPage from './pages/AboutPage'
import CertificateVaultPage from './pages/CertificateVaultPage'
import NotFoundPage from './pages/NotFoundPage'

export default function App() {
  return (
    <ThemeProvider>
      <ProjectsProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<RootLayout />}>
              <Route index element={<HomePage />} />
              <Route path="explore" element={<ExplorePage />} />
              <Route path="category/:categoryId" element={<CategoryPage />} />
              <Route path="about" element={<AboutPage />} />
              <Route path="about/vault" element={<CertificateVaultPage />} />
              <Route path="*" element={<NotFoundPage />} />
            </Route>
          </Routes>
        </BrowserRouter>
      </ProjectsProvider>
    </ThemeProvider>
  )
}
