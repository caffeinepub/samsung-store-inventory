import { Toaster } from "@/components/ui/sonner";
import { useQueryClient } from "@tanstack/react-query";
import { Loader2 } from "lucide-react";
import { useEffect, useState } from "react";
import Layout from "./components/Layout";
import ProfileSetupModal from "./components/ProfileSetupModal";
import { useInternetIdentity } from "./hooks/useInternetIdentity";
import {
  useGetCallerUserProfile,
  useIsCallerAdmin,
  useSaveCallerUserProfile,
} from "./hooks/useQueries";
import Dashboard from "./pages/Dashboard";
import LoginPage from "./pages/LoginPage";
import ReportsPage from "./pages/ReportsPage";
import ServiceCentrePage from "./pages/ServiceCentrePage";
import StorePage from "./pages/StorePage";
import UserManagementPage from "./pages/UserManagementPage";

export type Page =
  | "dashboard"
  | "store"
  | "service-centre"
  | "reports"
  | "users";

function AppContent() {
  const { identity, isInitializing } = useInternetIdentity();
  const queryClient = useQueryClient();
  const isAuthenticated = !!identity;

  const {
    data: userProfile,
    isLoading: profileLoading,
    isFetched: profileFetched,
  } = useGetCallerUserProfile();
  const { data: isAdmin, isLoading: adminLoading } = useIsCallerAdmin();
  const saveProfileMutation = useSaveCallerUserProfile();

  const [currentPage, setCurrentPage] = useState<Page>("store");

  useEffect(() => {
    if (isAdmin) setCurrentPage("dashboard");
  }, [isAdmin]);

  const showProfileSetup =
    isAuthenticated &&
    !profileLoading &&
    profileFetched &&
    userProfile === null;

  const handleSaveProfile = async (name: string) => {
    await saveProfileMutation.mutateAsync({ name });
    queryClient.invalidateQueries({ queryKey: ["currentUserProfile"] });
  };

  if (isInitializing) {
    return (
      <div
        className="min-h-screen flex items-center justify-center"
        style={{
          background:
            "linear-gradient(135deg, oklch(0.11 0.028 240), oklch(0.13 0.03 235))",
        }}
      >
        <div className="flex flex-col items-center gap-4">
          <Loader2
            className="w-8 h-8 animate-spin"
            style={{ color: "oklch(0.52 0.22 263)" }}
          />
          <p className="text-sm text-muted-foreground">Initializing...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) return <LoginPage />;

  if (adminLoading || (profileLoading && !profileFetched)) {
    return (
      <div
        className="min-h-screen flex items-center justify-center"
        style={{
          background:
            "linear-gradient(135deg, oklch(0.11 0.028 240), oklch(0.13 0.03 235))",
        }}
      >
        <div className="flex flex-col items-center gap-4">
          <Loader2
            className="w-8 h-8 animate-spin"
            style={{ color: "oklch(0.52 0.22 263)" }}
          />
          <p className="text-sm text-muted-foreground">
            Loading your workspace...
          </p>
        </div>
      </div>
    );
  }

  const handleNavigate = (page: Page) => {
    if ((page === "dashboard" || page === "users") && !isAdmin) return;
    setCurrentPage(page);
  };

  const renderPage = () => {
    switch (currentPage) {
      case "dashboard":
        return isAdmin ? <Dashboard /> : null;
      case "store":
        return <StorePage isAdmin={!!isAdmin} />;
      case "service-centre":
        return <ServiceCentrePage isAdmin={!!isAdmin} />;
      case "reports":
        return <ReportsPage />;
      case "users":
        return isAdmin ? <UserManagementPage /> : null;
      default:
        return <StorePage isAdmin={!!isAdmin} />;
    }
  };

  return (
    <>
      <Layout
        currentPage={currentPage}
        onNavigate={handleNavigate}
        isAdmin={!!isAdmin}
      >
        {renderPage()}
      </Layout>
      <ProfileSetupModal
        open={showProfileSetup}
        onSave={handleSaveProfile}
        isPending={saveProfileMutation.isPending}
      />
      <Toaster
        position="bottom-right"
        toastOptions={{
          style: {
            background: "oklch(0.19 0.032 240)",
            border: "1px solid oklch(0.26 0.04 240)",
            color: "oklch(0.93 0.018 240)",
          },
        }}
      />
    </>
  );
}

export default function App() {
  return <AppContent />;
}
