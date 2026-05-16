import { Switch, Route, Router as WouterRouter } from "wouter";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";
import { useEffect } from "react";
import { initializeStorage } from "@/lib/storage";

// Components
import Navbar from "@/components/Navbar";

// Pages
import BookTaxi from "@/pages/BookTaxi";
import AdminDashboard from "@/pages/AdminDashboard";
import Drivers from "@/pages/Drivers";
import TrackBooking from "@/pages/TrackBooking";

function Router() {
  return (
    <Switch>
      <Route path="/" component={BookTaxi} />
      <Route path="/admin" component={AdminDashboard} />
      <Route path="/drivers" component={Drivers} />
      <Route path="/track" component={TrackBooking} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  useEffect(() => {
    initializeStorage();
  }, []);

  return (
    <TooltipProvider>
      <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
        <div className="min-h-screen bg-slate-50 flex flex-col font-sans">
          <Navbar />
          <main className="flex-1 container mx-auto px-4 py-8">
            <Router />
          </main>
        </div>
      </WouterRouter>
      <Toaster />
    </TooltipProvider>
  );
}

export default App;
