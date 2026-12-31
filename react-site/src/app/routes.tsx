import { Navigate, Route, Routes } from 'react-router-dom'
import { PublicLayout } from '../layouts/PublicLayout'
import { HomePage } from '../pages/HomePage'
import { GenericPage } from '../pages/GenericPage'
import { BlogArticlePage, BlogIndexPage } from '../pages/BlogPages'
import { FounderPage, LegalPage } from '../pages/LegalAndFounderPages'
import { NotFoundPage } from '../pages/NotFoundPage'
import { AdminApp } from '../features/admin/AdminApp'
import { CorporatePage } from '../pages/CorporatePages'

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
        <Route path="/ar/services/" element={<CorporatePage kind="services" />} />
        <Route path="/ar/work/" element={<CorporatePage kind="work" />} />
        <Route path="/ar/about/" element={<CorporatePage kind="about" />} />
        <Route path="/ar/contact/" element={<CorporatePage kind="contact" />} />
        <Route path="/en/" element={<HomePage />} />
        <Route path="/en/blog/" element={<BlogIndexPage />} />
        <Route path="/en/blog/:slug/" element={<BlogArticlePage />} />
        <Route path="/en/founder/" element={<FounderPage />} />
        <Route path="/en/privacy/" element={<LegalPage />} />
        <Route path="/en/terms/" element={<LegalPage />} />
        <Route path="/en/services/" element={<CorporatePage kind="services" />} />
        <Route path="/en/work/" element={<CorporatePage kind="work" />} />
        <Route path="/en/about/" element={<CorporatePage kind="about" />} />
        <Route path="/en/contact/" element={<CorporatePage kind="contact" />} />
        <Route path="/en/:section/" element={<GenericPage />} />
        <Route path="/ar/:section/" element={<GenericPage />} />
      </Route>
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  )
}
