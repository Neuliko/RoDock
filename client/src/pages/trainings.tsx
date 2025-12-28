import { useState } from "react";
import { useTrainings, useCreateTraining, useUpdateTraining } from "@/hooks/use-trainings";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { format } from "date-fns";
import { Calendar as CalendarIcon, Plus, User, PlayCircle, XCircle, CheckCircle } from "lucide-react";
import { useUser } from "@/hooks/use-auth";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertTrainingSchema } from "@shared/schema";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { z } from "zod";

// Create a schema that accepts strings for date input, then coerces
const createTrainingFormSchema = insertTrainingSchema.extend({
  startTime: z.string().transform(str => new Date(str)),
});

type CreateTrainingFormValues = z.infer<typeof createTrainingFormSchema>;

export default function TrainingsPage() {
  const { data: user } = useUser();
  const { data: trainings, isLoading } = useTrainings();
  const createTraining = useCreateTraining();
  const updateTraining = useUpdateTraining();
  const [isCreateOpen, setIsCreateOpen] = useState(false);

  const form = useForm<CreateTrainingFormValues>({
    resolver: zodResolver(createTrainingFormSchema),
    defaultValues: {
      type: "Basic Training",
      hostId: user?.id || 0,
      status: "scheduled",
      notes: "",
    },
  });

  const onSubmit = (data: CreateTrainingFormValues) => {
    createTraining.mutate({ ...data, hostId: user!.id }, {
      onSuccess: () => setIsCreateOpen(false)
    });
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "active": return "bg-emerald-500/10 text-emerald-500 border-emerald-500/20";
      case "completed": return "bg-blue-500/10 text-blue-500 border-blue-500/20";
      case "cancelled": return "bg-red-500/10 text-red-500 border-red-500/20";
      default: return "bg-slate-500/10 text-slate-400 border-slate-500/20";
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-display font-bold">Training Schedule</h1>
          <p className="text-muted-foreground">Manage and track group training sessions.</p>
        </div>
        
        <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
          <DialogTrigger asChild>
            <Button size="lg" className="shadow-lg shadow-primary/20">
              <Plus className="w-4 h-4 mr-2" />
              Schedule Training
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[425px]">
            <DialogHeader>
              <DialogTitle>Schedule New Training</DialogTitle>
            </DialogHeader>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 pt-4">
                <FormField
                  control={form.control}
                  name="type"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Training Type</FormLabel>
                      <FormControl>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <SelectTrigger>
                            <SelectValue placeholder="Select type" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="Basic Training">Basic Training</SelectItem>
                            <SelectItem value="Advanced Training">Advanced Training</SelectItem>
                            <SelectItem value="Shift">Shift</SelectItem>
                            <SelectItem value="Tryout">Tryout</SelectItem>
                          </SelectContent>
                        </Select>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="startTime"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Start Time</FormLabel>
                      <FormControl>
                        <Input type="datetime-local" {...field} value={field.value instanceof Date ? field.value.toISOString().slice(0, 16) : field.value} onChange={e => field.onChange(e.target.value)} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="notes"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Notes (Optional)</FormLabel>
                      <FormControl>
                        <Input placeholder="E.g. Meet at spawn" {...field} value={field.value || ""} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <DialogFooter>
                  <Button type="submit" disabled={createTraining.isPending}>
                    {createTraining.isPending ? "Scheduling..." : "Schedule Training"}
                  </Button>
                </DialogFooter>
              </form>
            </Form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {isLoading ? (
          <p className="text-muted-foreground col-span-full text-center py-12">Loading trainings...</p>
        ) : trainings?.length === 0 ? (
          <div className="col-span-full flex flex-col items-center justify-center py-12 text-muted-foreground border-2 border-dashed border-white/5 rounded-2xl bg-white/5">
            <CalendarIcon className="w-12 h-12 mb-4 opacity-50" />
            <p className="text-lg font-medium">No trainings scheduled</p>
            <p className="text-sm">Create one to get started.</p>
          </div>
        ) : (
          trainings?.map((training) => (
            <Card key={training.id} className="bg-card/40 border-white/5 hover:border-white/10 transition-all duration-300">
              <CardHeader className="pb-3">
                <div className="flex justify-between items-start">
                  <Badge variant="outline" className={`capitalize ${getStatusColor(training.status)}`}>
                    {training.status}
                  </Badge>
                  {user?.id === training.hostId && training.status === "scheduled" && (
                    <Button 
                      size="sm" 
                      variant="ghost" 
                      className="h-6 w-6 p-0 text-muted-foreground hover:text-red-400"
                      onClick={() => updateTraining.mutate({ id: training.id, status: "cancelled" })}
                    >
                      <XCircle className="w-4 h-4" />
                    </Button>
                  )}
                </div>
                <CardTitle className="mt-2">{training.type}</CardTitle>
                <div className="flex items-center text-xs text-muted-foreground mt-1 gap-2">
                  <CalendarIcon className="w-3 h-3" />
                  {format(new Date(training.startTime), "PPp")}
                </div>
              </CardHeader>
              <CardContent className="text-sm space-y-2 pb-3">
                <div className="flex items-center gap-2 text-muted-foreground">
                  <User className="w-3.5 h-3.5" />
                  <span>Host ID: {training.hostId}</span>
                </div>
                {training.notes && (
                  <p className="text-muted-foreground bg-white/5 p-2 rounded-md text-xs border border-white/5">
                    {training.notes}
                  </p>
                )}
              </CardContent>
              <CardFooter className="pt-2 border-t border-white/5">
                {training.status === "scheduled" && user?.id === training.hostId ? (
                  <Button 
                    className="w-full bg-emerald-600 hover:bg-emerald-700 text-white" 
                    size="sm"
                    onClick={() => updateTraining.mutate({ id: training.id, status: "active" })}
                  >
                    <PlayCircle className="w-4 h-4 mr-2" />
                    Start Session
                  </Button>
                ) : training.status === "active" && user?.id === training.hostId ? (
                  <Button 
                    className="w-full" 
                    variant="outline"
                    size="sm"
                    onClick={() => updateTraining.mutate({ id: training.id, status: "completed" })}
                  >
                    <CheckCircle className="w-4 h-4 mr-2" />
                    Mark Completed
                  </Button>
                ) : (
                  <Button variant="ghost" size="sm" className="w-full" disabled>
                    View Details
                  </Button>
                )}
              </CardFooter>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}
