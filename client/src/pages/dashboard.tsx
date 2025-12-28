import { useUser } from "@/hooks/use-auth";
import { useTrainings } from "@/hooks/use-trainings";
import { usePromotions } from "@/hooks/use-promotions";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Users, Clock, Trophy, Activity, Calendar } from "lucide-react";
import { format } from "date-fns";

export default function Dashboard() {
  const { data: user } = useUser();
  const { data: trainings } = useTrainings();
  const { data: promotions } = usePromotions();

  const activeTrainings = trainings?.filter(t => t.status === "active") || [];
  const scheduledTrainings = trainings?.filter(t => t.status === "scheduled") || [];
  const pendingPromotions = promotions?.filter(p => p.status === "pending") || [];

  const stats = [
    { 
      label: "Active Trainings", 
      value: activeTrainings.length, 
      icon: Activity,
      color: "text-emerald-400",
      bg: "bg-emerald-400/10"
    },
    { 
      label: "Scheduled", 
      value: scheduledTrainings.length, 
      icon: Calendar,
      color: "text-blue-400",
      bg: "bg-blue-400/10"
    },
    { 
      label: "Pending Promotions", 
      value: pendingPromotions.length, 
      icon: Trophy,
      color: "text-amber-400",
      bg: "bg-amber-400/10"
    },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-display font-bold mb-2">Welcome back, {user?.displayName}</h1>
        <p className="text-muted-foreground">Here's what's happening in the group today.</p>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        {stats.map((stat, i) => (
          <Card key={i} className="glass-card border-none bg-card/40 hover:bg-card/60 transition-colors">
            <CardContent className="p-6 flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">{stat.label}</p>
                <p className="text-3xl font-display font-bold mt-2">{stat.value}</p>
              </div>
              <div className={`p-4 rounded-xl ${stat.bg}`}>
                <stat.icon className={`w-6 h-6 ${stat.color}`} />
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card className="bg-card/30 border-white/5">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Calendar className="w-5 h-5 text-primary" />
              Upcoming Trainings
            </CardTitle>
            <CardDescription>Scheduled sessions for the next 24 hours</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {scheduledTrainings.length === 0 ? (
              <p className="text-sm text-muted-foreground py-4 text-center">No trainings scheduled.</p>
            ) : (
              scheduledTrainings.slice(0, 5).map(training => (
                <div key={training.id} className="flex items-center justify-between p-3 rounded-lg bg-white/5 border border-white/5">
                  <div className="flex flex-col">
                    <span className="font-medium text-sm">{training.type}</span>
                    <span className="text-xs text-muted-foreground">Host ID: {training.hostId}</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-primary bg-primary/10 px-2 py-1 rounded">
                    <Clock className="w-3 h-3" />
                    {format(new Date(training.startTime), "MMM d, h:mm a")}
                  </div>
                </div>
              ))
            )}
          </CardContent>
        </Card>

        <Card className="bg-card/30 border-white/5">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Trophy className="w-5 h-5 text-amber-500" />
              Recent Promotion Requests
            </CardTitle>
            <CardDescription>Pending approval from High Command</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {pendingPromotions.length === 0 ? (
              <p className="text-sm text-muted-foreground py-4 text-center">No pending requests.</p>
            ) : (
              pendingPromotions.slice(0, 5).map(promo => (
                <div key={promo.id} className="flex items-center justify-between p-3 rounded-lg bg-white/5 border border-white/5">
                  <div className="flex flex-col">
                    <span className="font-medium text-sm">{promo.targetUsername}</span>
                    <span className="text-xs text-muted-foreground">To Rank ID: {promo.newRankId}</span>
                  </div>
                  <span className="text-xs px-2 py-1 rounded bg-amber-500/10 text-amber-500 border border-amber-500/20 uppercase font-semibold tracking-wider">
                    Pending
                  </span>
                </div>
              ))
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
