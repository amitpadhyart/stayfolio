import type { ReactNode } from 'react';
import { Routes, Route } from 'react-router-dom';
import { Nav } from '@/components/Nav';
import { Footer } from '@/components/Footer';
import { ProtectedRoute } from '@/components/ProtectedRoute';
import { Home } from '@/pages/Home';
import { Search } from '@/pages/Search';
import { ListingDetail } from '@/pages/ListingDetail';
import { Login } from '@/pages/Login';
import { Register } from '@/pages/Register';
import { Trips } from '@/pages/Trips';
import { Wishlist } from '@/pages/Wishlist';
import { ComingSoon } from '@/pages/ComingSoon';

function Layout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen flex flex-col">
      <Nav />
      <main className="flex-1">{children}</main>
      <Footer />
    </div>
  );
}

export default function App() {
  return (
    <Layout>
      <Routes>
        <Route path="/" element={<Home />} />

        {/* Search & discovery */}
        <Route path="/search" element={<Search />} />
        <Route path="/listings/:id" element={<ListingDetail />} />

        {/* Auth */}
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/forgot-password" element={<ComingSoon label="Reset your password." />} />

        {/* Guest */}
        <Route
          path="/trips"
          element={
            <ProtectedRoute>
              <Trips />
            </ProtectedRoute>
          }
        />
        <Route
          path="/wishlist"
          element={
            <ProtectedRoute>
              <Wishlist />
            </ProtectedRoute>
          }
        />

        {/* Host */}
        <Route path="/host/become" element={<ComingSoon label="Become a host." />} />
        <Route
          path="/host/dashboard"
          element={
            <ProtectedRoute roles={['host', 'admin']}>
              <ComingSoon label="Host dashboard." />
            </ProtectedRoute>
          }
        />

        {/* Admin */}
        <Route
          path="/admin"
          element={
            <ProtectedRoute roles={['admin']}>
              <ComingSoon label="Admin panel." />
            </ProtectedRoute>
          }
        />

        {/* 404 */}
        <Route path="*" element={<ComingSoon label="This page wandered off." />} />
      </Routes>
    </Layout>
  );
}
