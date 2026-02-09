import { useQuery } from "@tanstack/react-query";
import { complaintAPI } from "@/lib/api";
import { KPICard } from "@/components/KPICard";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { FileText, CheckCircle, Clock, AlertTriangle, TrendingUp, Building2 } from "lucide-react";
import { motion } from "framer-motion";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from "recharts";

const COLORS = ["hsl(239, 84%, 67%)", "hsl(160, 84%, 39%)", "hsl(38, 92%, 50%)", "hsl(0, 84%, 60%)", "hsl(220, 9%, 46%)"];

export default function Analytics() {
  const { data: complaints = [] } = useQuery({
    queryKey: ["analytics-complaints"],
    queryFn: async () => {
      const response = await complaintAPI.getAll();
      return response.data || [];
    },
  });

  const total = complaints.length;
  const resolved = complaints.filter((c: any) => c.status === "RESOLVED").length;
  const inProgress = complaints.filter((c: any) => c.status === "IN_PROGRESS").length;
  const escalated = complaints.filter((c: any) => c.statusEscalated || c.escalated).length; // Check both naming conventions
  const resolvedRate = total > 0 ? Math.round((resolved / total) * 100) : 0;

  const statusData = [
    { name: "Pending", value: complaints.filter((c: any) => c.status === "PENDING").length },
    { name: "In Progress", value: inProgress },
    { name: "Resolved", value: resolved },
    { name: "Escalated", value: complaints.filter((c: any) => c.status === "ESCALATED").length },
    { name: "Closed", value: complaints.filter((c: any) => c.status === "CLOSED").length },
  ].filter(d => d.value > 0);

  const categoryData = ["Academic", "Infrastructure", "Placement", "Hostel", "Library", "Other"]
    .map(c => ({ name: c, count: complaints.filter((x: any) => x.category === c).length }))
    .filter(d => d.count > 0);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Analytics</h1>
        <p className="text-muted-foreground mt-1">Insights into complaint resolution performance</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <KPICard title="Total Complaints" value={total} icon={FileText} delay={0} />
        <KPICard title="Resolution Rate" value={`${resolvedRate}%`} icon={TrendingUp} delay={0.1} />
        <KPICard title="Active" value={inProgress} icon={Clock} delay={0.2} />
        <KPICard title="Escalated" value={escalated} icon={EscalatedIcon} delay={0.3} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}>
          <Card className="glass-card">
            <CardHeader><CardTitle className="text-lg">By Category</CardTitle></CardHeader>
            <CardContent>
              {categoryData.length > 0 ? (
                <ResponsiveContainer width="100%" height={250}>
                  <BarChart data={categoryData}>
                    <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                    <YAxis tick={{ fontSize: 12 }} />
                    <Tooltip />
                    <Bar dataKey="count" fill="hsl(239, 84%, 67%)" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <p className="text-center text-muted-foreground py-12">No data yet</p>
              )}
            </CardContent>
          </Card>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }}>
          <Card className="glass-card">
            <CardHeader><CardTitle className="text-lg">By Status</CardTitle></CardHeader>
            <CardContent>
              {statusData.length > 0 ? (
                <ResponsiveContainer width="100%" height={250}>
                  <PieChart>
                    <Pie data={statusData} cx="50%" cy="50%" outerRadius={80} dataKey="value" label={({ name, value }: any) => `${name}: ${value}`}>
                      {statusData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <p className="text-center text-muted-foreground py-12">No data yet</p>
              )}
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </div>
  );
}

const EscalatedIcon = AlertTriangle;

