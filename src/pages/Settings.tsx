import React, { useState } from "react";
import Layout from "@/components/layout/Layout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Separator } from "@/components/ui/separator";
import { Lock, Bell, Palette, ShieldCheck, Loader2 } from "lucide-react";
import api from "@/lib/api";
import { toast } from "sonner";
import { useTheme } from "@/contexts/ThemeContext";

const Settings = () => {
  const { theme, toggleTheme, flavor, setFlavor } = useTheme();
  const [loading, setLoading] = useState(false);
  const [passwords, setPasswords] = useState({
    oldPassword: "",
    newPassword: "",
    confirmPassword: ""
  });

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    if (passwords.newPassword !== passwords.confirmPassword) {
      return toast.error("New passwords do not match.");
    }

    try {
      setLoading(true);
      await api.put("/auth/change-password", {
        oldPassword: passwords.oldPassword,
        newPassword: passwords.newPassword
      });
      toast.success("Security credentials updated successfully.");
      setPasswords({ oldPassword: "", newPassword: "", confirmPassword: "" });
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Failed to update password.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Layout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-black tracking-tighter uppercase glow-text">Account Terminal</h1>
          <p className="text-muted-foreground text-xs uppercase tracking-widest font-bold">Secure Access & Identity Management</p>
        </div>

        <Tabs defaultValue="security" className="w-full">
          <TabsList className="bg-transparent border-b rounded-none w-full justify-start gap-8 h-12 mb-8">
            <TabsTrigger value="security" className="data-[state=active]:border-primary border-b-2 border-transparent rounded-none bg-transparent px-0 font-bold uppercase text-[10px] tracking-[0.2em]">Security</TabsTrigger>
            <TabsTrigger value="notifications" className="data-[state=active]:border-primary border-b-2 border-transparent rounded-none bg-transparent px-0 font-bold uppercase text-[10px] tracking-[0.2em]">Notifications</TabsTrigger>
            <TabsTrigger value="appearance" className="data-[state=active]:border-primary border-b-2 border-transparent rounded-none bg-transparent px-0 font-bold uppercase text-[10px] tracking-[0.2em]">Appearance</TabsTrigger>
          </TabsList>

          <TabsContent value="security" className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Card className="tech-card">
                <CardHeader>
                  <CardTitle className="text-sm font-bold flex items-center gap-2"><Lock className="h-4 w-4" /> Reset Credentials</CardTitle>
                  <CardDescription className="text-[10px] uppercase">Update your login protocol</CardDescription>
                </CardHeader>
                <CardContent>
                  <form onSubmit={handlePasswordChange} className="space-y-4">
                    <div className="space-y-2">
                      <Label className="text-[10px] uppercase font-bold text-muted-foreground">Current Password</Label>
                      <Input 
                        type="password" 
                        value={passwords.oldPassword} 
                        onChange={(e) => setPasswords({...passwords, oldPassword: e.target.value})}
                        className="bg-muted/30 border-primary/10" 
                      />
                    </div>
                    <div className="space-y-2">
                      <Label className="text-[10px] uppercase font-bold text-muted-foreground">New Encryption Key (Password)</Label>
                      <Input 
                        type="password" 
                        value={passwords.newPassword} 
                        onChange={(e) => setPasswords({...passwords, newPassword: e.target.value})}
                        className="bg-muted/30 border-primary/10" 
                      />
                    </div>
                    <div className="space-y-2">
                      <Label className="text-[10px] uppercase font-bold text-muted-foreground">Confirm New Key</Label>
                      <Input 
                        type="password" 
                        value={passwords.confirmPassword} 
                        onChange={(e) => setPasswords({...passwords, confirmPassword: e.target.value})}
                        className="bg-muted/30 border-primary/10" 
                      />
                    </div>
                    <Button type="submit" disabled={loading} className="w-full uppercase font-black text-[10px] tracking-widest shadow-glow">
                      {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <ShieldCheck className="h-4 w-4 mr-2" />}
                      Update Protocol
                    </Button>
                  </form>
                </CardContent>
              </Card>

              <Card className="tech-card h-fit">
                <CardHeader>
                  <CardTitle className="text-sm font-bold">Two-Factor Authentication</CardTitle>
                  <CardDescription className="text-[10px] uppercase">Enhanced Node Security</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center justify-between p-3 rounded-lg bg-primary/5 border border-primary/10">
                    <div className="space-y-0.5">
                      <p className="text-[10px] font-bold uppercase">Authenticator App</p>
                      <p className="text-[9px] text-muted-foreground">Secure your account with 2FA.</p>
                    </div>
                    <Switch disabled />
                  </div>
                  <p className="text-[10px] text-primary/60 italic leading-snug">Note: 2FA is currently in beta for UBIT kernel nodes.</p>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="notifications" className="space-y-6">
            <Card className="tech-card max-w-2xl">
              <CardHeader><CardTitle className="text-sm uppercase tracking-widest flex items-center gap-2"><Bell className="h-4 w-4" /> Preference Nodes</CardTitle></CardHeader>
              <CardContent className="space-y-6">
                {[
                  { title: "Grade Alerts", desc: "Notify when a course grade is finalized." },
                  { title: "Assignment Deadlines", desc: "Reminder 24 hours before a task expires." },
                  { title: "Broadcast Notifications", desc: "Real-time department announcements." },
                  { title: "Direct Messages", desc: "In-app alerts for private communications." }
                ].map((pref, i) => (
                  <div key={i} className="flex items-center justify-between group">
                    <div className="space-y-0.5">
                      <Label className="text-sm font-bold uppercase group-hover:text-primary transition-colors">{pref.title}</Label>
                      <p className="text-[10px] text-muted-foreground">{pref.desc}</p>
                    </div>
                    <Switch defaultChecked />
                  </div>
                ))}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="appearance" className="space-y-6">
            <Card className="tech-card max-w-2xl">
              <CardHeader><CardTitle className="text-sm uppercase tracking-widest flex items-center gap-2"><Palette className="h-4 w-4" /> Interface Config</CardTitle></CardHeader>
              <CardContent className="space-y-6">
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label className="text-sm font-bold uppercase">Dark Mode (Terminal Aesthetic)</Label>
                    <p className="text-[10px] text-muted-foreground">Standard UBIT developer interface.</p>
                  </div>
                  <Switch 
                    checked={theme === "dark"} 
                    onCheckedChange={toggleTheme} 
                  />
                </div>

                <Separator className="bg-primary/10" />

                <div className="space-y-4">
                  <Label className="text-sm font-bold uppercase">Light Mode Theme Flavor</Label>
                  <div className="grid grid-cols-3 gap-4">
                    {[
                      { id: 'department', name: 'Department', desc: 'Brown/Tan building theme' },
                      { id: 'classic', name: 'Classic', desc: 'Blue/White clean look' },
                      { id: 'modern', name: 'Modern', desc: 'Purple/Modern aesthetic' }
                    ].map((f) => (
                      <button
                        key={f.id}
                        onClick={() => setFlavor(f.id as any)}
                        className={`p-4 rounded-xl border-2 transition-all text-left ${
                          flavor === f.id 
                            ? 'border-primary bg-primary/5' 
                            : 'border-primary/10 hover:border-primary/30'
                        }`}
                      >
                        <p className="text-xs font-black uppercase">{f.name}</p>
                        <p className="text-[9px] text-muted-foreground mt-1">{f.desc}</p>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex items-center justify-between opacity-50">
                  <div className="space-y-0.5">
                    <Label className="text-sm font-bold uppercase">High Contrast</Label>
                    <p className="text-[10px] text-muted-foreground">Enhanced accessibility protocols.</p>
                  </div>
                  <Switch disabled />
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </Layout>
  );
};

export default Settings;