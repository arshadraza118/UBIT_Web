import React, { useState, useEffect } from "react";
import Layout from "@/components/layout/Layout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Separator } from "@/components/ui/separator";
import { Loader2, Save, ShieldAlert, Globe, BellRing, Mail } from "lucide-react";
import api from "@/lib/api";
import { toast } from "sonner";
import { motion } from "framer-motion";

const AdminSettings = () => {
  const [settings, setSettings] = useState<any>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const fetchSettings = async () => {
    try {
      setLoading(true);
      const response = await api.get("/admin/settings");
      setSettings(response.data);
    } catch (error) {
      toast.error("Failed to load department settings.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSettings();
  }, []);

  const handleUpdateSetting = (key: string, value: any) => {
    setSettings({ ...settings, [key]: value });
  };

  const saveSettings = async () => {
    try {
      setSaving(true);
      await api.put("/admin/settings", settings);
      toast.success("Department protocols updated successfully.");
    } catch (error) {
      toast.error("Failed to sync settings with Mainnet.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) return (
    <Layout>
      <div className="flex items-center justify-center h-[60vh]"><Loader2 className="animate-spin h-8 w-8 text-primary" /></div>
    </Layout>
  );

  return (
    <Layout>
      <div className="space-y-6">
        <div className="flex justify-between items-end border-b border-primary/10 pb-4">
          <div>
            <h1 className="text-4xl font-black tracking-tighter uppercase glow-text">Core Settings</h1>
            <p className="text-[10px] font-bold text-primary/60 uppercase tracking-[0.3em]">Department Management System</p>
          </div>
          <Button onClick={saveSettings} disabled={saving} className="rounded-full px-8 shadow-glow">
            {saving ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Save className="h-4 w-4 mr-2" />}
            Sync Mainnet
          </Button>
        </div>

        <Tabs defaultValue="general" className="w-full">
          <TabsList className="bg-transparent gap-4 mb-8">
            <TabsTrigger value="general" className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent uppercase text-[10px] font-black tracking-widest px-0 pb-2">General</TabsTrigger>
            <TabsTrigger value="security" className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent uppercase text-[10px] font-black tracking-widest px-0 pb-2">Security</TabsTrigger>
            <TabsTrigger value="academic" className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent uppercase text-[10px] font-black tracking-widest px-0 pb-2">Academic Policy</TabsTrigger>
          </TabsList>

          <TabsContent value="general" className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Card className="tech-card">
                <CardHeader>
                  <CardTitle className="text-sm font-bold flex items-center gap-2"><Globe className="h-4 w-4" /> Identity</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <Label className="text-xs uppercase font-bold text-muted-foreground">Institute Name</Label>
                    <Input 
                      value={settings.siteName || "Umaer Basha Institute of Information Technology"} 
                      onChange={(e) => handleUpdateSetting('siteName', e.target.value)}
                      className="bg-muted/30 border-primary/10"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-xs uppercase font-bold text-muted-foreground">Admin Contact Email</Label>
                    <Input 
                      value={settings.adminEmail || "support@ubit.edu"} 
                      onChange={(e) => handleUpdateSetting('adminEmail', e.target.value)}
                      className="bg-muted/30 border-primary/10"
                    />
                  </div>
                </CardContent>
              </Card>

              <Card className="tech-card">
                <CardHeader>
                  <CardTitle className="text-sm font-bold flex items-center gap-2"><BellRing className="h-4 w-4" /> System Status</CardTitle>
                </CardHeader>
                <CardContent className="space-y-6 pt-4">
                  <div className="flex items-center justify-between">
                    <div className="space-y-0.5">
                      <Label className="text-sm font-bold uppercase tracking-tighter">Maintenance Mode</Label>
                      <p className="text-[10px] text-muted-foreground">Restrict access to all nodes except Admins.</p>
                    </div>
                    <Switch 
                      checked={settings.maintenanceMode === "true" || settings.maintenanceMode === true} 
                      onCheckedChange={(val) => handleUpdateSetting('maintenanceMode', val)} 
                    />
                  </div>
                  <Separator className="bg-primary/5" />
                  <div className="flex items-center justify-between">
                    <div className="space-y-0.5">
                      <Label className="text-sm font-bold uppercase tracking-tighter">Public Registrations</Label>
                      <p className="text-[10px] text-muted-foreground">Allow new user nodes to self-initialize.</p>
                    </div>
                    <Switch checked={true} disabled />
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="security" className="space-y-6">
            <Card className="tech-card border-destructive/20 bg-destructive/5">
              <CardHeader>
                <CardTitle className="text-sm font-bold text-destructive flex items-center gap-2"><ShieldAlert className="h-4 w-4" /> Root Access Control</CardTitle>
                <CardDescription>Emergency protocols and system-wide overrides.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between p-4 rounded-xl border border-destructive/20 bg-background/50">
                  <div className="space-y-1">
                    <p className="text-xs font-black uppercase text-destructive">Wipe Session Data</p>
                    <p className="text-[10px] text-muted-foreground">Clear all active login tokens and force re-auth.</p>
                  </div>
                  <Button variant="destructive" size="sm" className="uppercase text-[9px] font-black tracking-widest">Execute Wipe</Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="academic">
            <Card className="tech-card">
              <CardHeader><CardTitle className="text-sm uppercase tracking-widest">Academic Thresholds</CardTitle></CardHeader>
              <CardContent className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div className="space-y-2">
                    <Label className="text-xs font-bold text-primary/60">Minimum Exam Attendance (%)</Label>
                    <Input type="number" defaultValue={75} className="bg-muted/30 border-primary/10" />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-xs font-bold text-primary/60">Passing GPA Tier</Label>
                    <Input type="number" step="0.1" defaultValue={2.0} className="bg-muted/30 border-primary/10" />
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </Layout>
  );
};

export default AdminSettings;
