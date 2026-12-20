import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { PublicLayout } from '../layouts/PublicLayout';
import { AppLayout } from '../layouts/AppLayout';
import { AdminLayout } from '../layouts/AdminLayout';
import { AdminRoute, ProtectedRoute } from '../components/ProtectedRoute';

import { WelcomePage } from '../modules/auth/WelcomePage';
const LoginPage = React.lazy(() => import('../modules/auth/LoginPage').then(m => ({ default: m.LoginPage })));
const RegisterPage = React.lazy(() => import('../modules/auth/RegisterPage').then(m => ({ default: m.RegisterPage })));
const ForgotPasswordPage = React.lazy(() => import('../modules/auth/PasswordRecoveryPages').then(m => ({ default: m.ForgotPasswordPage })));
const ResetPasswordPage = React.lazy(() => import('../modules/auth/PasswordRecoveryPages').then(m => ({ default: m.ResetPasswordPage })));
const CommunityRulesPage = React.lazy(() => import('../modules/auth/CommunityRulesPage').then(m => ({ default: m.CommunityRulesPage })));

const HomeDashboardPage = React.lazy(() => import('../modules/profile/HomeDashboardPage').then(m => ({ default: m.HomeDashboardPage })));
const ProfilePage = React.lazy(() => import('../modules/profile/ProfilePage').then(m => ({ default: m.ProfilePage })));
const SettingsPrivacyPage = React.lazy(() => import('../modules/profile/SettingsPrivacyPage').then(m => ({ default: m.SettingsPrivacyPage })));

const PublishProductWizard = React.lazy(() => import('../modules/products/PublishProductWizard').then(m => ({ default: m.PublishProductWizard })));
const MyProductsPage = React.lazy(() => import('../modules/products/MyProductsPage').then(m => ({ default: m.MyProductsPage })));

const ExplorePage = React.lazy(() => import('../modules/explore/ExplorePage').then(m => ({ default: m.ExplorePage })));
const ProductDetailPage = React.lazy(() => import('../modules/explore/ProductDetailPage').then(m => ({ default: m.ProductDetailPage })));

const MatchesPage = React.lazy(() => import('../modules/matching/MatchesPage').then(m => ({ default: m.MatchesPage })));
const MatchRoomPage = React.lazy(() => import('../modules/matching/MatchRoomPage').then(m => ({ default: m.MatchRoomPage })));
const ExchangesPage = React.lazy(() => import('../modules/exchanges/ExchangesPage').then(m => ({ default: m.ExchangesPage })));

const CircularTreePage = React.lazy(() => import('../modules/circular-tree/CircularTreePage').then(m => ({ default: m.CircularTreePage })));
const ImpactPage = React.lazy(() => import('../modules/impact/ImpactPage').then(m => ({ default: m.ImpactPage })));
const EducationCenterPage = React.lazy(() => import('../modules/education/EducationCenterPage').then(m => ({ default: m.EducationCenterPage })));
const NotificationsPage = React.lazy(() => import('../modules/notifications/NotificationsPage').then(m => ({ default: m.NotificationsPage })));

const AdminDashboardPage = React.lazy(() => import('../modules/administration/AdminDashboardPage').then(m => ({ default: m.AdminDashboardPage })));
const AdminModerationPage = React.lazy(() => import('../modules/administration/AdminModerationPage').then(m => ({ default: m.AdminModerationPage })));
const AdminUsersPage = React.lazy(() => import('../modules/administration/AdminUsersPage').then(m => ({ default: m.AdminUsersPage })));
const AdminTerritorialPage = React.lazy(() => import('../modules/administration/AdminTerritorialPage').then(m => ({ default: m.AdminTerritorialPage })));
const AdminEducationPage = React.lazy(() => import('../modules/administration/AdminEducationPage').then(m => ({ default: m.AdminEducationPage })));
const AdminHistoryPage = React.lazy(() => import('../modules/administration/AdminReportsLogsPage').then(m => ({ default: m.AdminHistoryPage })));
const AdminReportsPage = React.lazy(() => import('../modules/administration/AdminReportsLogsPage').then(m => ({ default: m.AdminReportsPage })));

const AdaptiveShell: React.FC = () => {
  const { user } = useAuth();
  return user ? <AppLayout /> : <PublicLayout />;
};

export const AppRouter: React.FC = () => {
  return (
    <BrowserRouter basename={import.meta.env.BASE_URL}>
      <React.Suspense fallback={
        <div role="status" className="min-h-screen grid place-items-center bg-[#0B1E33] text-white">
          Cargando página…
        </div>
      }>
        <Routes>
          {/* Rutas públicas */}
          <Route element={<PublicLayout />}>
            <Route path="/" element={<WelcomePage />} />
            <Route path="/iniciar-sesion" element={<LoginPage />} />
            <Route path="/registro" element={<RegisterPage />} />
            <Route path="/recuperar-contrasena" element={<ForgotPasswordPage />} />
            <Route path="/restablecer-contrasena" element={<ResetPasswordPage />} />
            <Route path="/reglas-comunitarias" element={<CommunityRulesPage />} />
          </Route>

          {/* Rutas adaptativas (accesibles tanto para visitantes como para usuarios autenticados) */}
          <Route element={<AdaptiveShell />}>
            <Route path="/explorar" element={<ExplorePage />} />
            <Route path="/producto/:id" element={<ProductDetailPage />} />
            <Route path="/impacto" element={<ImpactPage />} />
            <Route path="/educacion" element={<EducationCenterPage />} />
          </Route>

          {/* Rutas autenticadas de la comunidad */}
          <Route
            element={
              <ProtectedRoute>
                <AppLayout />
              </ProtectedRoute>
            }
          >
            <Route path="/inicio" element={<HomeDashboardPage />} />
            <Route path="/publicar" element={<PublishProductWizard />} />
            <Route path="/mis-publicaciones" element={<MyProductsPage />} />
            <Route path="/matches" element={<MatchesPage />} />
            <Route path="/matches/:matchId" element={<MatchRoomPage />} />
            <Route path="/intercambios" element={<ExchangesPage />} />
            <Route path="/mi-arbol" element={<CircularTreePage />} />
            <Route path="/notificaciones" element={<NotificationsPage />} />
            <Route path="/perfil" element={<ProfilePage />} />
            <Route path="/configuracion" element={<SettingsPrivacyPage />} />
          </Route>

          {/* Panel de administración independiente y protegido por roles */}
          <Route
            path="/admin"
            element={
              <AdminRoute>
                <AdminLayout />
              </AdminRoute>
            }
          >
            <Route index element={<AdminDashboardPage />} />
            <Route path="moderacion" element={<AdminModerationPage />} />
            <Route path="usuarios" element={<AdminUsersPage />} />
            <Route path="territorio" element={<AdminTerritorialPage />} />
            <Route path="educacion" element={<AdminEducationPage />} />
            <Route path="denuncias" element={<AdminReportsPage />} />
            <Route path="historial" element={<AdminHistoryPage />} />
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </React.Suspense>
    </BrowserRouter>
  );
};
