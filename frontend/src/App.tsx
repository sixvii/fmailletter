import { useEffect, useState } from "react";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { ThemeProvider } from "@/hooks/use-theme";
import { AuthProvider, useAuth } from "@/hooks/use-auth";
import { AccentColorInitializer } from "@/components/AccentColorInitializer";
import AppStartupLoader from "@/components/AppStartupLoader";

import LockScreen from "@/components/LockScreen";
import Index from "./pages/Index";
import ReceivedPage from "./pages/ReceivedPage";
import SettingsPage from "./pages/SettingsPage";
import CreateLetterPage from "./pages/CreateLetterPage";
import LoginPage from "./pages/LoginPage";
import SignupPage from "./pages/SignupPage";
import ProfilePage from "./pages/ProfilePage";
import LetterDetailPage from "./pages/LetterDetailPage";
import FollowPage from "./pages/FollowPage";
import ResetPasswordPage from "./pages/ResetPasswordPage";
import ReplyLetterPage from "./pages/ReplyLetterPage";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const STARTUP_SPLASH_MS = 1200;

const AppRoutes = () => (
  <LockScreen>
    <BrowserRouter>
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
    </BrowserRouter>
  </LockScreen>
);

const AppBootstrapGate = () => {
  const { loading } = useAuth();
  const [splashReady, setSplashReady] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => setSplashReady(true), STARTUP_SPLASH_MS);
    return () => window.clearTimeout(timer);
  }, []);

  if (loading || !splashReady) {
    return <AppStartupLoader />;
  }

  return <AppRoutes />;
};

const App = () => (
  <QueryClientProvider client={queryClient}>
    <ThemeProvider>
      <AuthProvider>
        <AccentColorInitializer />
        <TooltipProvider>
          <Toaster />
          <Sonner />
          <AppBootstrapGate />
        </TooltipProvider>
      </AuthProvider>
    </ThemeProvider>
  </QueryClientProvider>
);

export default App;
