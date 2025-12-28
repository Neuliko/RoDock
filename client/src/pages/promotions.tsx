import { usePromotions, useCreatePromotion, useUpdatePromotion } from "@/hooks/use-promotions";
import { useUser } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertPromotionRequestSchema } from "@shared/schema";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { z } from "zod";
import { useState } from "react";
import { Plus, Check, X, User } from "lucide-react";

// Frontend validation schema
const promotionFormSchema = insertPromotionRequestSchema.extend({
  newRankId: z.coerce.number().min(1, "Rank ID required"),
});

type PromotionFormValues = z.infer<typeof promotionFormSchema>;

export default function PromotionsPage() {
  const { data: user } = useUser();
  const { data: promotions, isLoading } = usePromotions();
  const createPromotion = useCreatePromotion();
  const updatePromotion = useUpdatePromotion();
  const [isOpen, setIsOpen] = useState(false);

  const form = useForm<PromotionFormValues>({
    resolver: zodResolver(promotionFormSchema),
    defaultValues: {
      targetUsername: "",
      targetRobloxId: "",
      newRankId: 0,
      reason: "",
      recommenderId: user?.id,
    },
  });

  const onSubmit = (data: PromotionFormValues) => {
    createPromotion.mutate({ ...data, recommenderId: user!.id }, {
      onSuccess: () => {
        setIsOpen(false);
        form.reset();
      }
    });
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row justify-between gap-4">
        <div>
          <h1 className="text-3xl font-display font-bold">Promotion Requests</h1>
          <p className="text-muted-foreground">Submit and review rank change requests.</p>
        </div>

        <Dialog open={isOpen} onOpenChange={setIsOpen}>
          <DialogTrigger asChild>
            <Button size="lg" className="shadow-lg shadow-primary/20">
              <Plus className="w-4 h-4 mr-2" />
              New Request
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Submit Promotion Request</DialogTitle>
            </DialogHeader>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 pt-4">
                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="targetUsername"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Username</FormLabel>
                        <FormControl>
                          <Input placeholder="RobloxUser123" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="targetRobloxId"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Roblox ID</FormLabel>
                        <FormControl>
                          <Input placeholder="12345678" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
                
                <FormField
                  control={form.control}
                  name="newRankId"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>New Rank ID</FormLabel>
                      <FormControl>
                        <Input type="number" placeholder="255" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="reason"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Reason for Promotion</FormLabel>
                      <FormControl>
                        <Textarea placeholder="Explain why this user deserves a promotion..." {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <DialogFooter>
                  <Button type="submit" disabled={createPromotion.isPending}>
                    {createPromotion.isPending ? "Submitting..." : "Submit Request"}
                  </Button>
                </DialogFooter>
              </form>
            </Form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid gap-4">
        {isLoading ? (
          <p className="text-center py-8 text-muted-foreground">Loading requests...</p>
        ) : promotions?.length === 0 ? (
          <Card className="bg-card/40 border-dashed border-white/10">
            <CardContent className="flex flex-col items-center justify-center py-12 text-muted-foreground">
              <User className="w-12 h-12 mb-4 opacity-50" />
              <p>No promotion requests found.</p>
            </CardContent>
          </Card>
        ) : (
          promotions?.map((promo) => (
            <Card key={promo.id} className="bg-card/40 border-white/5 hover:bg-card/60 transition-colors">
              <CardContent className="p-6 flex flex-col md:flex-row items-start md:items-center gap-6">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <h3 className="font-bold text-lg">{promo.targetUsername}</h3>
                    <Badge variant="outline" className="text-muted-foreground">Rank ID: {promo.newRankId}</Badge>
                    <Badge className={`uppercase text-[10px] tracking-wider ${
                      promo.status === 'pending' ? 'bg-amber-500/10 text-amber-500 border-amber-500/20' :
                      promo.status === 'approved' ? 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20' :
                      'bg-red-500/10 text-red-500 border-red-500/20'
                    }`}>
                      {promo.status}
                    </Badge>
                  </div>
                  <p className="text-sm text-muted-foreground mb-1">Recommended by ID: {promo.recommenderId}</p>
                  <p className="text-sm bg-white/5 p-3 rounded-lg border border-white/5 mt-2">"{promo.reason}"</p>
                </div>

                {user?.role === "admin" && promo.status === "pending" && (
                  <div className="flex gap-2 w-full md:w-auto mt-4 md:mt-0">
                    <Button 
                      size="sm" 
                      className="bg-emerald-600 hover:bg-emerald-700 text-white flex-1 md:flex-none"
                      onClick={() => updatePromotion.mutate({ id: promo.id, status: "approved" })}
                      disabled={updatePromotion.isPending}
                    >
                      <Check className="w-4 h-4 mr-2" />
                      Approve
                    </Button>
                    <Button 
                      size="sm" 
                      variant="destructive" 
                      className="flex-1 md:flex-none"
                      onClick={() => updatePromotion.mutate({ id: promo.id, status: "rejected" })}
                      disabled={updatePromotion.isPending}
                    >
                      <X className="w-4 h-4 mr-2" />
                      Reject
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}
