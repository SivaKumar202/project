import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { complaintAPI, authAPI, userAPI } from "@/lib/api";
import { StatusBadge } from "@/components/StatusBadge";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { toast } from "@/hooks/use-toast";
import { format } from "date-fns";
import { motion } from "framer-motion";
import { UserPlus } from "lucide-react";

export default function AllComplaints() {
  const queryClient = useQueryClient();

  const { data: complaints = [], isLoading } = useQuery({
    queryKey: ["all-complaints"],
    queryFn: async () => {
      const response = await complaintAPI.getAll();
      return response.data || [];
    },
  });

  // Note: We might need a proper endpoint for fetching staff
  const { data: staff = [] } = useQuery({
    queryKey: ["staff-profiles"],
    queryFn: async () => {
      // For now, if we don't have a staff endpoint, we might need to add one or use a generic user fetch
      try {
        const response = await userAPI.getStaff();
        return response.data || [];
      } catch (e) {
        console.error("Failed to fetch staff:", e);
        return [];
      }
    },
  });

  const assignMutation = useMutation({
    mutationFn: async ({ complaintId, assignedTo }: { complaintId: string; assignedTo: string }) => {
      await complaintAPI.assign({ complaintId, assignedToId: assignedTo });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["all-complaints"] });
      toast({ title: "Complaint assigned" });
    },
    onError: (err: any) => {
      toast({ title: "Failed to assign", description: err.response?.data?.message || err.message, variant: "destructive" });
    },
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">All Complaints</h1>
        <p className="text-muted-foreground mt-1">Manage and assign complaints to staff</p>
      </div>

      <div className="space-y-3">
        {complaints.map((c: any, i: number) => (
          <motion.div key={c._id || c.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.03 }}>
            <Card className="glass-card hover:shadow-lg transition-shadow">
              <CardContent className="p-5">
                <div className="flex items-start justify-between gap-4">
                  <div className="min-w-0 flex-1">
                    <h3 className="font-semibold text-sm">{c.subject}</h3>
                    <p className="text-xs text-muted-foreground mt-1 line-clamp-2">{c.description}</p>
                    <div className="flex items-center gap-2 mt-3 flex-wrap">
                      <Badge variant="secondary" className="text-xs">{c.category}</Badge>
                      <Badge variant="outline" className="text-xs">{c.target}</Badge>
                      <span className="text-xs text-muted-foreground">
                        {format(new Date(c.createdAt || c.created_at), "MMM d, yyyy")}
                      </span>
                    </div>
                  </div>
                  <div className="flex flex-col items-end gap-2">
                    <StatusBadge status={c.status} />
                    {!c.assignedTo && !c.assigned_to && (
                      <Dialog>
                        <DialogTrigger asChild>
                          <Button variant="outline" size="sm" className="text-xs">
                            <UserPlus className="w-3 h-3 mr-1" /> Assign
                          </Button>
                        </DialogTrigger>
                        <DialogContent>
                          <DialogHeader>
                            <DialogTitle>Assign Complaint</DialogTitle>
                          </DialogHeader>
                          <div className="space-y-4">
                            <p className="text-sm text-muted-foreground">Assign "{c.subject}" to a staff member:</p>
                            {staff.length === 0 ? (
                              <p className="text-sm text-center py-4">No staff available to assign.</p>
                            ) : staff.map((s: any) => (
                              <Button
                                key={s.id || s._id}
                                variant="outline"
                                className="w-full justify-start"
                                onClick={() => assignMutation.mutate({ complaintId: c._id || c.id, assignedTo: s.id || s._id })}
                              >
                                {s.name} ({s.role})
                              </Button>
                            ))}
                          </div>
                        </DialogContent>
                      </Dialog>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>
    </div>
  );
}

