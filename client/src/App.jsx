import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { MotionConfig } from 'framer-motion';
import { LanguageProvider } from './context/LanguageContext';
import { AuthProvider } from './context/AuthContext';
import { SiteProvider } from './context/SiteContext';
import { PublicLayout } from './components/layout/PublicLayout';

// Public Pages (all 9 requested)
import { HomePage } from './pages/HomePage';
import { SoftwareSolutionsPage } from './pages/SoftwareSolutionsPage';
import { AccountingServicesPage } from './pages/AccountingServicesPage';
import { ProjectsPage } from './pages/ProjectsPage';
import { AboutPage } from './pages/AboutPage';
import { TeamPage } from './pages/TeamPage';
import { ContactPage } from './pages/ContactPage';
import { AccountPage } from './pages/AccountPage';
import { ServiceDetailsPage } from './pages/ServiceDetailsPage';
import { ProjectDetailsPage } from './pages/ProjectDetailsPage';

// Protected Admin Dashboard
import { AdminLoginPage } from './pages/admin/AdminLoginPage';
import { AdminLayout } from './pages/admin/AdminLayout';
import { AdminOverviewPage } from './pages/admin/AdminOverviewPage';
import { AdminServicesPage } from './pages/admin/AdminServicesPage';
import { AdminProjectsPage } from './pages/admin/AdminProjectsPage';
import { AdminRequestsPage } from './pages/admin/AdminRequestsPage';
import { AdminClientsPage } from './pages/admin/AdminClientsPage';
import { AdminMessagesPage } from './pages/admin/AdminMessagesPage';
import { AdminTeamPage } from './pages/admin/AdminTeamPage';
import { AdminTestimonialsPage } from './pages/admin/AdminTestimonialsPage';
import { AdminContentPage } from './pages/admin/AdminContentPage';
import { AdminSettingsPage } from './pages/admin/AdminSettingsPage';

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <LanguageProvider>
        <AuthProvider>
          <SiteProvider>
            <BrowserRouter>
              <Routes>
                {/* Public Routes */}
                <Route element={<PublicLayout />}>
                  <Route path="/" element={<HomePage />} />
                  <Route path="/software-solutions" element={<SoftwareSolutionsPage />} />
                  <Route path="/accounting-services" element={<AccountingServicesPage />} />
                  <Route path="/services/:slug" element={<ServiceDetailsPage />} />
                  <Route path="/projects" element={<ProjectsPage />} />
                  <Route path="/projects/:slug" element={<ProjectDetailsPage />} />
                  <Route path="/about" element={<AboutPage />} />
                  <Route path="/team" element={<TeamPage />} />
                  <Route path="/contact" element={<ContactPage />} />
                  <Route path="/account" element={<AccountPage />} />
                </Route>

                {/* Admin Auth & Dashboard */}
                <Route path="/admin/login" element={<AdminLoginPage />} />
                <Route path="/admin" element={<AdminLayout />}>
                  <Route index element={<AdminOverviewPage />} />
                  <Route path="services" element={<AdminServicesPage />} />
                  <Route path="projects" element={<AdminProjectsPage />} />
                  <Route path="requests" element={<AdminRequestsPage />} />
                  <Route path="clients" element={<AdminClientsPage />} />
                  <Route path="messages" element={<AdminMessagesPage />} />
                  <Route path="team" element={<AdminTeamPage />} />
                  <Route path="testimonials" element={<AdminTestimonialsPage />} />
                  <Route path="content" element={<AdminContentPage />} />
                  <Route path="settings" element={<AdminSettingsPage />} />
                </Route>

                {/* Catch-all */}
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </BrowserRouter>
          </SiteProvider>
        </AuthProvider>
      </LanguageProvider>
    </MotionConfig>
  );
}
