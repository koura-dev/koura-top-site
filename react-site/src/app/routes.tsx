import { Navigate, Route, Routes } from 'react-router-dom'
import { PublicLayout } from '../layouts/PublicLayout'
import { HomePage } from '../pages/HomePage'
import { GenericPage } from '../pages/GenericPage'
import { BlogArticlePage, BlogIndexPage } from '../pages/BlogPages'
import { FounderPage, LegalPage } from '../pages/LegalAndFounderPages'
import { NotFoundPage } from '../pages/NotFoundPage'
import { AdminApp } from '../features/admin/AdminApp'

export function AppRoutes() {
  return (
    <Routes>
      <Route path="/admin/*" element={<AdminApp />} />
      <Route path="/" element={<Navigate to="/ar/" replace />} />
      <Route element={<PublicLayout />}>
        <Route path="/ar/" element={<HomePage />} />
        <Route path="/ar/blog/" element={<BlogIndexPage />} />
        <Route path="/ar/blog/:slug/" element={<BlogArticlePage />} />
        <Route path="/ar/founder/" element={<FounderPage />} />
        <Route path="/ar/privacy/" element={<LegalPage />} />
        <Route path="/ar/terms/" element={<LegalPage />} />
        <Route path="/ar/:section/" element={<GenericPage />} />
      </Route>
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  )
}
