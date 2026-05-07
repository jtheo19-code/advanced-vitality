import { Switch, Route, Router as WouterRouter, Redirect } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";
import { AppProvider, useAppContext } from "@/context/AppContext";
import { Loader2 } from "lucide-react";

import Access from "@/pages/Access";
import Onboarding from "@/pages/Onboarding";
import Home from "@/pages/Home";
import Workouts from "@/pages/Workouts";
import Nutrition from "@/pages/Nutrition";
import Progress from "@/pages/Progress";
import More from "@/pages/More";
import Labs from "@/pages/Labs";
import Supplements from "@/pages/Supplements";
import Community from "@/pages/Community";
import CommunityPost from "@/pages/CommunityPost";
import Cardio from "@/pages/Cardio";
import CustomMacros from "@/pages/CustomMacros";
import WeightHistory from "@/pages/WeightHistory";
import Profile from "@/pages/Profile";
import CheckIn from "@/pages/CheckIn";
import RorkReference from "@/pages/RorkReference";

const queryClient = new QueryClient();

function ProtectedRoute({ component: Component, path }: { component: React.ComponentType; path?: string }) {
  const { state } = useAppContext();

  if (state.loading) {
    return (
      <div className="flex items-center justify-center min-h-[100dvh]">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  const accessValidated = localStorage.getItem("@av/accessValidated") === "true";

  if (!state.authorized && !accessValidated) {
    return <Redirect to="/access" />;
  }

  if (!state.authorized && accessValidated && path !== "/onboarding") {
    return <Redirect to="/onboarding" />;
  }

  if (state.authorized && !state.onboarded && path !== "/onboarding") {
    return <Redirect to="/onboarding" />;
  }

  return <Component />;
}

function Router() {
  const { state } = useAppContext();

  if (state.loading) {
    return (
      <div className="flex items-center justify-center min-h-[100dvh]">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <Switch>
      <Route path="/" component={() => <Redirect to={state.authorized ? "/home" : "/access"} />} />
      <Route path="/access" component={Access} />
      <Route path="/onboarding" component={() => <ProtectedRoute component={Onboarding} path="/onboarding" />} />
      <Route path="/home" component={() => <ProtectedRoute component={Home} />} />
      <Route path="/workouts" component={() => <ProtectedRoute component={Workouts} />} />
      <Route path="/nutrition" component={() => <ProtectedRoute component={Nutrition} />} />
      <Route path="/progress" component={() => <ProtectedRoute component={Progress} />} />
      <Route path="/more" component={() => <ProtectedRoute component={More} />} />
      <Route path="/labs" component={() => <ProtectedRoute component={Labs} />} />
      <Route path="/supplements" component={() => <ProtectedRoute component={Supplements} />} />
      <Route path="/community" component={() => <ProtectedRoute component={Community} />} />
      <Route path="/community/:id" component={() => <ProtectedRoute component={CommunityPost} />} />
      <Route path="/cardio" component={() => <ProtectedRoute component={Cardio} />} />
      <Route path="/custom-macros" component={() => <ProtectedRoute component={CustomMacros} />} />
      <Route path="/weight-history" component={() => <ProtectedRoute component={WeightHistory} />} />
      <Route path="/profile" component={() => <ProtectedRoute component={Profile} />} />
      <Route path="/check-in" component={() => <ProtectedRoute component={CheckIn} />} />
      <Route path="/rork" component={RorkReference} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <AppProvider>
          <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
            <Router />
          </WouterRouter>
          <Toaster />
        </AppProvider>
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
