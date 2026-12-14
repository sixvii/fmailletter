import { Suspense, lazy, useEffect, useState } from "react";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, useLocation } from "react-router-dom";
import { ThemeProvider } from "@/hooks/use-theme";
import { AuthProvider, useAuth } from "@/hooks/use-auth";
import { AccentColorInitializer } from "@/components/AccentColorInitializer";
import AppStartupLoader from "@/components/AppStartupLoader";
import { Spinner } from "@/components/ui/spinner";

import LockScreen from "@/components/LockScreen";

const loadIndexPage = () => import("./pages/Index");
const loadReceivedPage = () => import("./pages/ReceivedPage");
const loadSettingsPage = () => import("./pages/SettingsPage");
const loadCreateLetterPage = () => import("./pages/CreateLetterPage");
const loadLoginPage = () => import("./pages/LoginPage");
const loadSignupPage = () => import("./pages/SignupPage");
const loadProfilePage = () => import("./pages/ProfilePage");
const loadLetterDetailPage = () => import("./pages/LetterDetailPage");
const loadFollowPage = () => import("./pages/FollowPage");
const loadResetPasswordPage = () => import("./pages/ResetPasswordPage");
const loadReplyLetterPage = () => import("./pages/ReplyLetterPage");
const loadNotFoundPage = () => import("./pages/NotFound");

const Index = lazy(loadIndexPage);
const ReceivedPage = lazy(loadReceivedPage);
const SettingsPage = lazy(loadSettingsPage);
const CreateLetterPage = lazy(loadCreateLetterPage);
const LoginPage = lazy(loadLoginPage);
const SignupPage = lazy(loadSignupPage);
const ProfilePage = lazy(loadProfilePage);
const LetterDetailPage = lazy(loadLetterDetailPage);
const FollowPage = lazy(loadFollowPage);
const ResetPasswordPage = lazy(loadResetPasswordPage);
const ReplyLetterPage = lazy(loadReplyLetterPage);
const NotFound = lazy(loadNotFoundPage);

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      refetchOnWindowFocus: false,
      retry: 1,
    },
  },
});

const RouteChunkFallback = () => (
  <div className="min-h-screen bg-background flex items-center justify-center">
    <Spinner size="md" className="text-primary" />
  </div>
);

const RouteTransitionLoader = () => {
  const location = useLocation();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    setVisible(true);
    const timer = window.setTimeout(() => setVisible(false), 90);
    return () => window.clearTimeout(timer);
  }, [location.pathname]);

  if (!visible) return null;

  return (
    <div className="pointer-events-none fixed inset-0 z-[110] flex items-center justify-center">
      <div className="rounded-full border border-border bg-background/80 p-3 backdrop-blur-sm">
        <Spinner size="sm" className="text-primary" />
      </div>
    </div>
  );
};

const AppBootstrapGate = () => {
  const { loading, user } = useAuth();
  const location = useLocation();
  const pathname = location.pathname.replace(/\/+$/, "") || "/";
  const isAuthRoute = ["/login", "/signup", "/reset-password"].includes(pathname);

  useEffect(() => {
    if (loading || !user || pathname !== "/") return;

    const prefetch = () => {
      void loadReceivedPage();
      void loadCreateLetterPage();
      void loadFollowPage();
      void loadSettingsPage();
      void loadProfilePage();
    };

    if (typeof window.requestIdleCallback === "function") {
      const id = window.requestIdleCallback(prefetch, { timeout: 1200 });
      return () => window.cancelIdleCallback(id);
    }

    const timer = window.setTimeout(prefetch, 300);
    return () => window.clearTimeout(timer);
  }, [loading, pathname, user]);

  if (loading && !user && !isAuthRoute) {
    return <AppStartupLoader />;
  }

  return (
    <Suspense fallback={<RouteChunkFallback />}>
      <Routes>
        <Route path="/" element={<Index />} />
        <Route path="/received" element={<ReceivedPage />} />
        <Route path="/settings" element={<SettingsPage />} />
        <Route path="/create" element={<CreateLetterPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/signup" element={<SignupPage />} />
        <Route path="/profile" element={<ProfilePage />} />
        <Route path="/letter/:id" element={<LetterDetailPage />} />
        <Route path="/follow" element={<FollowPage />} />
        <Route path="/reset-password" element={<ResetPasswordPage />} />
        <Route path="/reply/:id" element={<ReplyLetterPage />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </Suspense>
  );
};

const AppRoutes = () => (
  <LockScreen>
    <BrowserRouter>
      <RouteTransitionLoader />
      <AppBootstrapGate />
    </BrowserRouter>
  </LockScreen>
);

const App = () => (
  <QueryClientProvider client={queryClient}>
    <ThemeProvider>
      <AuthProvider>
        <AccentColorInitializer />
        <TooltipProvider>
          <Toaster />
          <Sonner />
          <AppRoutes />
        </TooltipProvider>
      </AuthProvider>
    </ThemeProvider>
  </QueryClientProvider>
);

export default App;
