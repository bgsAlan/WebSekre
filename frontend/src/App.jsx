import React from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider, useAuth } from "./contexts/AuthContext";
import LoginPage from "./pages/LoginPage";
import DashboardPage from "./pages/DashboardPage";
import LetterRequestsPage from "./pages/LetterRequestsPage";
import LetterRequestDetailPage from "./pages/LetterRequestDetailPage";
import ProposalsPage from "./pages/ProposalsPage";
import ProposalDetailPage from "./pages/ProposalDetailPage";
import Layout from "./components/Layout";
import { Loader2 } from "lucide-react";

function ProtectedRoute({ children }) {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="w-8 h-8 animate-spin text-indigo-600" />
          <span className="text-sm font-medium text-slate-500">
            Memeriksa autentikasi...
          </span>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return children;
}

function PublicOnlyRoute({ children }) {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="w-8 h-8 animate-spin text-indigo-600" />
          <span className="text-sm font-medium text-slate-500">Memuat...</span>
        </div>
      </div>
    );
  }

  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  return children;
}

import BorrowingRequestsPage from "./pages/BorrowingRequestsPage";
import BorrowingRequestDetailPage from "./pages/BorrowingRequestDetailPage";
import ActivityPermitsPage from "./pages/ActivityPermitsPage";
import ActivityPermitDetailPage from "./pages/ActivityPermitDetailPage";
import SignatureRequestsPage from "./pages/SignatureRequestsPage";
import SignatureRequestDetailPage from "./pages/SignatureRequestDetailPage";
import InventoryPage from "./pages/InventoryPage";

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* Public Auth Route */}
          <Route
            path="/login"
            element={
              <PublicOnlyRoute>
                <LoginPage />
              </PublicOnlyRoute>
            }
          />

          {/* Protected Routes */}
          <Route
            element={
              <ProtectedRoute>
                <Layout />
              </ProtectedRoute>
            }
          >
            <Route path="/" element={<Navigate to="/dashboard" replace />} />
            <Route path="/dashboard" element={<DashboardPage />} />

            <Route path="/surat" element={<LetterRequestsPage />} />
            <Route path="/surat/:id" element={<LetterRequestDetailPage />} />

            <Route path="/proposal" element={<ProposalsPage />} />
            <Route path="/proposal/:id" element={<ProposalDetailPage />} />

            <Route
              path="/borrowing-requests"
              element={<BorrowingRequestsPage />}
            />
            <Route
              path="/borrowing-requests/:id"
              element={<BorrowingRequestDetailPage />}
            />

            <Route path="/activity-permits" element={<ActivityPermitsPage />} />
            <Route
              path="/activity-permits/:id"
              element={<ActivityPermitDetailPage />}
            />

            <Route
              path="/signature-requests"
              element={<SignatureRequestsPage />}
            />
            <Route
              path="/signature-requests/:id"
              element={<SignatureRequestDetailPage />}
            />
            <Route path="/inventory" element={<InventoryPage />} />
          </Route>

          {/* Catch-all */}
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
