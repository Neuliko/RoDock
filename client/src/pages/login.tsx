import { Button } from "@/components/ui/button";
import { useUser } from "@/hooks/use-auth";
import { Redirect } from "wouter";
import { ShieldCheck, ArrowRight } from "lucide-react";

export default function LoginPage() {
  const { data: user, isLoading } = useUser();

  if (!isLoading && user) {
    return <Redirect to="/" />;
  }

  const handleLogin = () => {
    // In a real app, this would redirect to Roblox OAuth
    // For this demo, we'll simulate a login or handle development mode differently
    // Assuming backend handles the OAuth flow via window.location
    window.location.href = "/api/auth/roblox"; // Assuming this is set up
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-slate-900 via-[#0a0f1c] to-black p-4">
      <div className="w-full max-w-md">
        <div className="bg-card/50 backdrop-blur-xl border border-white/10 rounded-3xl p-8 shadow-2xl relative overflow-hidden group">
          
          {/* Decorative glow */}
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-1/2 h-1/2 bg-primary/20 blur-[100px] rounded-full group-hover:bg-primary/30 transition-colors duration-500" />
          
          <div className="relative z-10 text-center space-y-6">
            <div className="w-20 h-20 mx-auto bg-gradient-to-br from-primary to-blue-600 rounded-2xl flex items-center justify-center shadow-lg shadow-primary/25 mb-8 rotate-3 group-hover:rotate-6 transition-transform duration-300">
              <ShieldCheck className="w-10 h-10 text-white" />
            </div>

            <div className="space-y-2">
              <h1 className="text-3xl font-display font-bold bg-clip-text text-transparent bg-gradient-to-b from-white to-white/70">
                Staff Access
              </h1>
              <p className="text-muted-foreground">
                Secure management dashboard for group rankings, trainings, and moderation.
              </p>
            </div>

            <div className="pt-4">
              <Button 
                onClick={handleLogin}
                size="lg" 
                className="w-full h-12 text-base font-semibold shadow-lg shadow-primary/20 hover:shadow-primary/40 transition-all duration-300 group/btn"
              >
                Login with Roblox
                <ArrowRight className="w-4 h-4 ml-2 group-hover/btn:translate-x-1 transition-transform" />
              </Button>
              <p className="mt-4 text-xs text-muted-foreground">
                By logging in, you agree to the staff handbook guidelines.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
