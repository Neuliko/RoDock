import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl, type InsertPromotionRequest } from "@shared/routes";
import { useToast } from "@/hooks/use-toast";

export function usePromotions() {
  return useQuery({
    queryKey: [api.promotions.list.path],
    queryFn: async () => {
      const res = await fetch(api.promotions.list.path, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch promotions");
      return api.promotions.list.responses[200].parse(await res.json());
    },
  });
}

export function useCreatePromotion() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (data: InsertPromotionRequest) => {
      // Ensure numeric fields are numbers
      const payload = {
        ...data,
        newRankId: Number(data.newRankId)
      };
      
      const res = await fetch(api.promotions.create.path, {
        method: api.promotions.create.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
        credentials: "include",
      });

      if (!res.ok) throw new Error("Failed to submit request");
      return api.promotions.create.responses[201].parse(await res.json());
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.promotions.list.path] });
      toast({ title: "Submitted", description: "Promotion request submitted." });
    },
    onError: (err) => {
      toast({ variant: "destructive", title: "Error", description: err.message });
    },
  });
}

export function useUpdatePromotion() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async ({ id, status }: { id: number; status: "approved" | "rejected" }) => {
      const url = buildUrl(api.promotions.update.path, { id });
      const res = await fetch(url, {
        method: api.promotions.update.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
        credentials: "include",
      });

      if (!res.ok) throw new Error("Failed to update request");
      return api.promotions.update.responses[200].parse(await res.json());
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.promotions.list.path] });
      toast({ title: "Updated", description: "Request status updated." });
    },
  });
}
