import { Switch, Route, Router as WouterRouter, Redirect } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";
import { AppProvider, useAppContext } from "@/context/AppContext";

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
import Subscription from "@/pages/Subscription";
import Profile from "@/pages/Profile";

const queryClient = new QueryClient();

function ProtectedRoute({ component: Component, ...rest }: any) {
  const { state } = useAppContext();
  if (!state.authorized) {
    return <Redirect to="/access" />;
  }
  if (!state.onboarded && rest.path !== "/onboarding") {
    return <Redirect to="/onboarding" />;
  }
  return <Component />;
}

function Router() {
  return (
    <Switch>
      <Route path="/" component={() => <Redirect to="/home" />} />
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
      <Route path="/subscription" component={() => <ProtectedRoute component={Subscription} />} />
      <Route path="/profile" component={() => <ProtectedRoute component={Profile} />} />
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