import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { userAPI } from "@/lib/api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { toast } from "@/hooks/use-toast";
import { UserPlus, Users } from "lucide-react";
import { motion } from "framer-motion";

const DEPARTMENTS = ["CSE", "ECE", "EEE", "MECH", "CIVIL", "IT"];

export default function StaffManagement() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<"HOD" | "TPO">("HOD");
  const [department, setDepartment] = useState("");
  const [creating, setCreating] = useState(false);

  const { data: staff = [], refetch } = useQuery({
    queryKey: ["all-staff"],
    queryFn: async () => {
      const response = await userAPI.getStaff();
      return response.data || [];
    },
  });

  const handleCreate = async () => {
    setCreating(true);
    try {
      let response;
      if (role === "HOD") {
        response = await userAPI.createHOD({ name, email, password, department });
      } else {
        response = await userAPI.createTPO({ name, email, password });
      }

      toast({ title: `${role} created successfully!` });
      refetch();
      setName(""); setEmail(""); setPassword(""); setDepartment("");
    } catch (err: any) {
      toast({ title: "Failed to create staff", description: err.response?.data?.message || err.message, variant: "destructive" });
    } finally {
      setCreating(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Staff Management</h1>
          <p className="text-muted-foreground mt-1">Manage HODs and TPOs</p>
        </div>
        <Dialog>
          <DialogTrigger asChild>
            <Button>
              <UserPlus className="w-4 h-4 mr-2" /> Add Staff
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Create Staff Member</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div className="space-y-2">
                <Label>Role</Label>
                <Select value={role} onValueChange={(v: "HOD" | "TPO") => setRole(v)}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="HOD">HOD</SelectItem>
                    <SelectItem value="TPO">TPO</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Full Name</Label>
                <Input value={name} onChange={e => setName(e.target.value)} placeholder="Dr. John Doe" />
              </div>
              <div className="space-y-2">
                <Label>Email</Label>
                <Input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="hod@sasi.ac.in" />
              </div>
              <div className="space-y-2">
                <Label>Password</Label>
                <Input type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="••••••••" />
              </div>
              {role === "HOD" && (
                <div className="space-y-2">
                  <Label>Department</Label>
                  <Select value={department} onValueChange={setDepartment}>
                    <SelectTrigger><SelectValue placeholder="Select" /></SelectTrigger>
                    <SelectContent>
                      {DEPARTMENTS.map(d => <SelectItem key={d} value={d}>{d}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
              )}
              <Button className="w-full" onClick={handleCreate} disabled={creating || !name || !email || !password || (role === "HOD" && !department)}>
                {creating ? "Creating..." : `Create ${role}`}
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {staff.map((s: any, i: number) => (
          <motion.div key={s._id || s.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
            <Card className="glass-card hover:shadow-lg transition-shadow">
              <CardContent className="p-5">
                <div className="flex items-center gap-3">
                  <Avatar className="w-12 h-12">
                    <AvatarFallback className="bg-primary/10 text-primary font-semibold">
                      {s.name?.split(" ").map((n: string) => n[0]).join("").toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <p className="font-semibold">{s.name}</p>
                    <p className="text-xs text-muted-foreground">{s.email}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2 mt-3">
                  <Badge variant="secondary">{s.role}</Badge>
                  {s.department && <Badge variant="outline">{s.department}</Badge>}
                </div>
              </CardContent>
            </Card>
          </motion.div>
        ))}
        {staff.length === 0 && (
          <Card className="glass-card col-span-full">
            <CardContent className="text-center py-16">
              <Users className="w-16 h-16 text-muted-foreground/20 mx-auto mb-4" />
              <h3 className="text-lg font-medium">No staff members</h3>
              <p className="text-muted-foreground text-sm mt-1">Add HODs and TPOs to get started</p>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}

