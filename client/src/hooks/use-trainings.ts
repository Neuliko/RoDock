import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl, type InsertTraining, type InsertAttendance } from "@shared/routes";
import { useToast } from "@/hooks/use-toast";

export function useTrainings(status?: "scheduled" | "active" | "completed" | "cancelled") {
  return useQuery({
    queryKey: [api.trainings.list.path, status],
    queryFn: async () => {
      const url = status 
        ? `${api.trainings.list.path}?status=${status}` 
        : api.trainings.list.path;
      
      const res = await fetch(url, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch trainings");
      return api.trainings.list.responses[200].parse(await res.json());
    },
  });
}

export function useTraining(id: number) {
  return useQuery({
    queryKey: [api.trainings.get.path, id],
    queryFn: async () => {
      const url = buildUrl(api.trainings.get.path, { id });
      const res = await fetch(url, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch training");
      return api.trainings.get.responses[200].parse(await res.json());
    },
    enabled: !!id,
  });
}

export function useCreateTraining() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (data: InsertTraining) => {
      const res = await fetch(api.trainings.create.path, {
        method: api.trainings.create.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
        credentials: "include",
      });
      
      if (!res.ok) {
        if (res.status === 400) {
          const error = api.trainings.create.responses[400].parse(await res.json());
          throw new Error(error.message);
        }
        throw new Error("Failed to create training");
      }
      return api.trainings.create.responses[201].parse(await res.json());
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.trainings.list.path] });
      toast({ title: "Success", description: "Training scheduled successfully." });
    },
    onError: (error) => {
      toast({ variant: "destructive", title: "Error", description: error.message });
    },
  });
}

export function useUpdateTraining() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async ({ id, ...updates }: { id: number } & Partial<InsertTraining>) => {
      const url = buildUrl(api.trainings.update.path, { id });
      const res = await fetch(url, {
        method: api.trainings.update.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updates),
        credentials: "include",
      });

      if (!res.ok) throw new Error("Failed to update training");
      return api.trainings.update.responses[200].parse(await res.json());
    },
    onSuccess: (_, { id }) => {
      queryClient.invalidateQueries({ queryKey: [api.trainings.list.path] });
      queryClient.invalidateQueries({ queryKey: [api.trainings.get.path, id] });
      toast({ title: "Updated", description: "Training updated successfully." });
    },
  });
}

export function useAttendance(trainingId: number) {
  return useQuery({
    queryKey: [api.attendance.list.path, trainingId],
    queryFn: async () => {
      const url = buildUrl(api.attendance.list.path, { id: trainingId });
      const res = await fetch(url, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch attendance");
      return api.attendance.list.responses[200].parse(await res.json());
    },
    enabled: !!trainingId,
  });
}

export function useRecordAttendance() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async ({ trainingId, ...data }: { trainingId: number } & Omit<InsertAttendance, "trainingId">) => {
      const url = buildUrl(api.attendance.record.path, { id: trainingId });
      const res = await fetch(url, {
        method: api.attendance.record.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
        credentials: "include",
      });

      if (!res.ok) throw new Error("Failed to record attendance");
      return api.attendance.record.responses[201].parse(await res.json());
    },
    onSuccess: (_, { trainingId }) => {
      queryClient.invalidateQueries({ queryKey: [api.attendance.list.path, trainingId] });
      toast({ title: "Recorded", description: "Attendance logged." });
    },
  });
}
