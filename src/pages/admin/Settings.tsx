import React, { useEffect, useState } from "react";
import Layout from "@/components/layout/Layout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import api from "@/lib/api";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";

const AdminSettings = () => {
  const [settings, setSettings] = useState<any>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const fetchSettings = async () => {
      try {
        setLoading(true);
        const response = await api.get("/admin/settings");
        setSettings(response.data || {});
      } catch (error) {
        console.error("Error fetching settings:", error);
        toast.error("Failed to load settings");
      } finally {
        setLoading(false);
      }
    };
    fetchSettings();
  }, []);

  const handleUpdateSetting = (key: string, value: any) => {
    setSettings((prev: any) => ({ ...prev, [key]: value }));
  };

  const saveSettings = async () => {
    try {
      setSaving(true);
      await api.put("/admin/settings", settings);
      toast.success("Settings updated successfully");
    } catch (error) {
      console.error("Error saving settings:", error);
      toast.error("Failed to save settings");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <Layout>
        <div className="flex items-center justify-center h-[60vh]">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Department Settings</h1>
            <p className="text-muted-foreground">Configure department-wide settings and preferences</p>
          </div>
          <Button onClick={saveSettings} disabled={saving}>
            {saving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Save All Changes
          </Button>
        </div>
        
        <Tabs defaultValue="general" className="w-full">
          <TabsList className="mb-4">
            <TabsTrigger value="general">General</TabsTrigger>
            <TabsTrigger value="academic">Academic</TabsTrigger>
            <TabsTrigger value="notifications">Notifications</TabsTrigger>
            <TabsTrigger value="security">Security</TabsTrigger>
            <TabsTrigger value="integrations">Integrations</TabsTrigger>
          </TabsList>
          
          <TabsContent value="general" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Department Information</CardTitle>
                <CardDescription>Configure department details and contact information</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="departmentName">Department Name</Label>
                    <Input 
                      id="departmentName" 
                      value={settings.departmentName || ""} 
                      onChange={(e) => handleUpdateSetting("departmentName", e.target.value)}
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="institution">Institution</Label>
                    <Input 
                      id="institution" 
                      value={settings.institution || ""} 
                      onChange={(e) => handleUpdateSetting("institution", e.target.value)}
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="departmentEmail">Department Email</Label>
                    <Input 
                      id="departmentEmail" 
                      type="email" 
                      value={settings.departmentEmail || ""} 
                      onChange={(e) => handleUpdateSetting("departmentEmail", e.target.value)}
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="departmentPhone">Department Phone</Label>
                    <Input 
                      id="departmentPhone" 
                      value={settings.departmentPhone || ""} 
                      onChange={(e) => handleUpdateSetting("departmentPhone", e.target.value)}
                    />
                  </div>
                  
                  <div className="space-y-2 md:col-span-2">
                    <Label htmlFor="departmentAddress">Department Address</Label>
                    <Input 
                      id="departmentAddress" 
                      value={settings.departmentAddress || ""} 
                      onChange={(e) => handleUpdateSetting("departmentAddress", e.target.value)}
                    />
                  </div>
                  
                  <div className="space-y-2 md:col-span-2">
                    <Label htmlFor="departmentDescription">Department Description</Label>
                    <Textarea 
                      id="departmentDescription" 
                      rows={4}
                      value={settings.departmentDescription || ""} 
                      onChange={(e) => handleUpdateSetting("departmentDescription", e.target.value)}
                    />
                  </div>
                </div>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader>
                <CardTitle>Portal Settings</CardTitle>
                <CardDescription>Configure the CS department portal appearance</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Portal Theme</Label>
                    <Select 
                      value={settings.portalTheme || "default"}
                      onValueChange={(val) => handleUpdateSetting("portalTheme", val)}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select theme" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="default">Default</SelectItem>
                        <SelectItem value="dark">Dark</SelectItem>
                        <SelectItem value="light">Light</SelectItem>
                        <SelectItem value="university">University Branded</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  
                  <div className="space-y-2">
                    <Label>Default Landing Page</Label>
                    <Select 
                      value={settings.defaultLandingPage || "dashboard"}
                      onValueChange={(val) => handleUpdateSetting("defaultLandingPage", val)}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select landing page" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="dashboard">Dashboard</SelectItem>
                        <SelectItem value="announcements">Announcements</SelectItem>
                        <SelectItem value="courses">Courses</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                
                <div className="space-y-4 mt-2">
                  <div className="flex items-center justify-between">
                    <div className="space-y-0.5">
                      <Label htmlFor="show-announcements">Show Announcements Banner</Label>
                      <p className="text-sm text-muted-foreground">
                        Display important announcements at the top of all pages
                      </p>
                    </div>
                    <Switch 
                      id="show-announcements" 
                      checked={!!settings.showAnnouncements} 
                      onCheckedChange={(val) => handleUpdateSetting("showAnnouncements", val)}
                    />
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <div className="space-y-0.5">
                      <Label htmlFor="show-academic-calendar">Academic Calendar Widget</Label>
                      <p className="text-sm text-muted-foreground">
                        Display upcoming academic events on the dashboard
                      </p>
                    </div>
                    <Switch 
                      id="show-academic-calendar" 
                      checked={!!settings.showAcademicCalendar} 
                      onCheckedChange={(val) => handleUpdateSetting("showAcademicCalendar", val)}
                    />
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <div className="space-y-0.5">
                      <Label htmlFor="ai-assistant">AI Assistant Feature</Label>
                      <p className="text-sm text-muted-foreground">
                        Enable the AI assistant feature for users
                      </p>
                    </div>
                    <Switch 
                      id="ai-assistant" 
                      checked={!!settings.aiAssistantEnabled} 
                      onCheckedChange={(val) => handleUpdateSetting("aiAssistantEnabled", val)}
                    />
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
          
          <TabsContent value="academic" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Academic Settings</CardTitle>
                <CardDescription>Configure academic policies and grading settings</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="space-y-0.5">
                      <Label htmlFor="show-grade-distribution">Show Grade Distribution</Label>
                      <p className="text-sm text-muted-foreground">
                        Allow instructors to see class grade distribution statistics
                      </p>
                    </div>
                    <Switch 
                      id="show-grade-distribution" 
                      checked={!!settings.showGradeDistribution} 
                      onCheckedChange={(val) => handleUpdateSetting("showGradeDistribution", val)}
                    />
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <div className="space-y-0.5">
                      <Label htmlFor="anonymous-grading">Anonymous Grading</Label>
                      <p className="text-sm text-muted-foreground">
                        Hide student names during assignment grading
                      </p>
                    </div>
                    <Switch 
                      id="anonymous-grading" 
                      checked={!!settings.anonymousGrading} 
                      onCheckedChange={(val) => handleUpdateSetting("anonymousGrading", val)}
                    />
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <div className="space-y-0.5">
                      <Label htmlFor="late-submissions">Allow Late Submissions</Label>
                      <p className="text-sm text-muted-foreground">
                        Enable instructors to accept late assignment submissions
                      </p>
                    </div>
                    <Switch 
                      id="late-submissions" 
                      checked={!!settings.allowLateSubmissions} 
                      onCheckedChange={(val) => handleUpdateSetting("allowLateSubmissions", val)}
                    />
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
          
          <TabsContent value="notifications" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Notification Settings</CardTitle>
                <CardDescription>Configure department-wide notification preferences</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="space-y-0.5">
                      <Label htmlFor="email-announcements">Department Announcements</Label>
                      <p className="text-sm text-muted-foreground">
                        Send email notifications for department-wide announcements
                      </p>
                    </div>
                    <Switch 
                      id="email-announcements" 
                      checked={settings.emailAnnouncements !== false}
                      onCheckedChange={(val) => handleUpdateSetting("emailAnnouncements", val)}
                    />
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <div className="space-y-0.5">
                      <Label htmlFor="grade-notifications">Grade Posting</Label>
                      <p className="text-sm text-muted-foreground">
                        Notify students when new grades are posted
                      </p>
                    </div>
                    <Switch 
                      id="grade-notifications" 
                      checked={settings.gradeNotifications !== false}
                      onCheckedChange={(val) => handleUpdateSetting("gradeNotifications", val)}
                    />
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <div className="space-y-0.5">
                      <Label htmlFor="assignment-reminders">Assignment Reminders</Label>
                      <p className="text-sm text-muted-foreground">
                        Send reminders for upcoming assignment deadlines
                      </p>
                    </div>
                    <Switch 
                      id="assignment-reminders" 
                      checked={settings.assignmentReminders !== false}
                      onCheckedChange={(val) => handleUpdateSetting("assignmentReminders", val)}
                    />
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <div className="space-y-0.5">
                      <Label htmlFor="event-notifications">Department Events</Label>
                      <p className="text-sm text-muted-foreground">
                        Send notifications for department events and activities
                      </p>
                    </div>
                    <Switch 
                      id="event-notifications" 
                      checked={settings.eventNotifications !== false}
                      onCheckedChange={(val) => handleUpdateSetting("eventNotifications", val)}
                    />
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <div className="space-y-0.5">
                      <Label htmlFor="system-maintenance">System Maintenance</Label>
                      <p className="text-sm text-muted-foreground">
                        Notify users about scheduled maintenance and downtime
                      </p>
                    </div>
                    <Switch 
                      id="system-maintenance" 
                      checked={settings.systemMaintenance !== false}
                      onCheckedChange={(val) => handleUpdateSetting("systemMaintenance", val)}
                    />
                  </div>
                </div>
                
                <div className="space-y-2 mt-2">
                  <Label htmlFor="announcement-template">Announcement Email Template</Label>
                  <Textarea 
                    id="announcement-template" 
                    rows={4}
                    value={settings.announcementTemplate || "Dear [NAME],\n\nThis is to inform you about an important announcement from the Computer Science Department:\n\n[ANNOUNCEMENT_TEXT]\n\nBest regards,\nComputer Science Department"}
                    onChange={(e) => handleUpdateSetting("announcementTemplate", e.target.value)}
                  />
                </div>
              </CardContent>
            </Card>
          </TabsContent>
          
          <TabsContent value="security" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Security Settings</CardTitle>
                <CardDescription>Configure security and privacy settings for the department portal</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="space-y-0.5">
                      <Label htmlFor="force-2fa">Require Two-Factor Authentication</Label>
                      <p className="text-sm text-muted-foreground">
                        Force all users to set up 2FA for their accounts
                      </p>
                    </div>
                    <Switch 
                      id="force-2fa" 
                      checked={!!settings.force2FA}
                      onCheckedChange={(val) => handleUpdateSetting("force2FA", val)}
                    />
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <div className="space-y-0.5">
                      <Label htmlFor="password-expiry">Password Expiry</Label>
                      <p className="text-sm text-muted-foreground">
                        Force users to change passwords every 90 days
                      </p>
                    </div>
                    <Switch 
                      id="password-expiry" 
                      checked={!!settings.passwordExpiry}
                      onCheckedChange={(val) => handleUpdateSetting("passwordExpiry", val)}
                    />
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <div className="space-y-0.5">
                      <Label htmlFor="session-timeout">Session Timeout</Label>
                      <p className="text-sm text-muted-foreground">
                        Automatically log out inactive users after 30 minutes
                      </p>
                    </div>
                    <Switch 
                      id="session-timeout" 
                      checked={!!settings.sessionTimeout}
                      onCheckedChange={(val) => handleUpdateSetting("sessionTimeout", val)}
                    />
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <div className="space-y-0.5">
                      <Label htmlFor="ip-restriction">IP Restrictions</Label>
                      <p className="text-sm text-muted-foreground">
                        Restrict admin access to specific IP addresses
                      </p>
                    </div>
                    <Switch 
                      id="ip-restriction" 
                      checked={!!settings.ipRestriction}
                      onCheckedChange={(val) => handleUpdateSetting("ipRestriction", val)}
                    />
                  </div>
                </div>
                
                <div className="space-y-2 mt-2">
                  <Label className="mb-2 block">Password Policy</Label>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="min-password-length">Minimum Password Length</Label>
                      <Select 
                        value={settings.minPasswordLength || "10"}
                        onValueChange={(val) => handleUpdateSetting("minPasswordLength", val)}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Select length" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="8">8 characters</SelectItem>
                          <SelectItem value="10">10 characters</SelectItem>
                          <SelectItem value="12">12 characters</SelectItem>
                          <SelectItem value="16">16 characters</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    
                    <div className="space-y-2">
                      <Label htmlFor="password-complexity">Password Complexity</Label>
                      <Select 
                        value={settings.passwordComplexity || "high"}
                        onValueChange={(val) => handleUpdateSetting("passwordComplexity", val)}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Select complexity" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="low">Low (Letters + Numbers)</SelectItem>
                          <SelectItem value="medium">Medium (+ Special Characters)</SelectItem>
                          <SelectItem value="high">High (+ Case Sensitivity)</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
          
          <TabsContent value="integrations" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>System Integrations</CardTitle>
                <CardDescription>Configure integrations with external tools and services</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-6">
                  <div className="flex items-center justify-between">
                    <div className="space-y-0.5 flex-1">
                      <div className="flex items-center gap-2">
                        <div className="bg-blue-100 p-2 rounded-md">
                          <svg className="h-6 w-6 text-blue-600" fill="currentColor" viewBox="0 0 24 24">
                            <path d="M12 0C5.371 0 0 5.371 0 12c0 5.3 3.438 9.8 8.205 11.387.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61-.546-1.386-1.332-1.755-1.332-1.755-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 21.796 24 17.3 24 12c0-6.629-5.371-12-12-12" />
                          </svg>
                        </div>
                        <div>
                          <p className="font-medium">GitHub</p>
                          <p className="text-sm text-muted-foreground">
                            Integration for code repositories and assignments
                          </p>
                        </div>
                      </div>
                    </div>
                    <Switch 
                      id="github-integration" 
                      checked={settings.githubIntegration !== false}
                      onCheckedChange={(val) => handleUpdateSetting("githubIntegration", val)}
                    />
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <div className="space-y-0.5 flex-1">
                      <div className="flex items-center gap-2">
                        <div className="bg-green-100 p-2 rounded-md">
                          <svg className="h-6 w-6 text-green-600" fill="currentColor" viewBox="0 0 24 24">
                            <path d="M2.003 5.884L10 9.882l7.997-3.998A2 2 0 0016 4H4a2 2 0 00-1.997 1.884z" />
                            <path d="M18 8.118l-8 4-8-4V14a2 2 0 002 2h12a2 2 0 002-2V8.118z" />
                          </svg>
                        </div>
                        <div>
                          <p className="font-medium">Google Workspace</p>
                          <p className="text-sm text-muted-foreground">
                            Google Drive, Calendar and Gmail integration
                          </p>
                        </div>
                      </div>
                    </div>
                    <Switch 
                      id="google-integration" 
                      checked={settings.googleIntegration !== false}
                      onCheckedChange={(val) => handleUpdateSetting("googleIntegration", val)}
                    />
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <div className="space-y-0.5 flex-1">
                      <div className="flex items-center gap-2">
                        <div className="bg-purple-100 p-2 rounded-md">
                          <svg className="h-6 w-6 text-purple-600" fill="currentColor" viewBox="0 0 24 24">
                            <path d="M22.2819 9.8211a5.9847 5.9847 0 0 0-.5157-4.9108 6.0462 6.0462 0 0 0-6.5098-2.9A6.0651 6.0651 0 0 0 4.9807 4.1818a5.9847 5.9847 0 0 0-3.9977 2.9 6.0462 6.0462 0 0 0 .7427 7.0966 5.98 5.98 0 0 0 .511 4.9107 6.051 6.051 0 0 0 6.5146 2.9001A5.9847 5.9847 0 0 0 13.2599 24a6.0557 6.0557 0 0 0 5.7718-4.2058 5.9894 5.9894 0 0 0 3.9977-2.9001 6.0557 6.0557 0 0 0-.7475-7.0729zm-9.022 12.6081a4.4755 4.4755 0 0 1-2.8764-1.0408l.1419-.0804 4.7783-2.7582a.7948.7948 0 0 0 .3927-.6813v-6.7369l2.02 1.1686a.071.071 0 0 1 .038.052v5.5826a4.504 4.504 0 0 1-4.4945 4.4944zm-9.6607-4.1254a4.4708 4.4708 0 0 1-.5346-3.0137l.142.0852 4.783 2.7582a.7712.7712 0 0 0 .7806 0l5.8428-3.3685v2.3324a.0804.0804 0 0 1-.0332.0615L9.74 19.9502a4.4992 4.4992 0 0 1-6.1408-1.6464zM2.3408 7.8956a4.485 4.485 0 0 1 2.3655-1.9728V11.6a.7664.7664 0 0 0 .3879.6765l5.8144 3.3543-2.0201 1.1685a.0757.0757 0 0 1-.071 0l-4.8303-2.7865A4.504 4.504 0 0 1 2.3408 7.872zm16.5963 3.8558L13.1038 8.364 15.1192 7.2a.0757.0757 0 0 1 .071 0l4.8303 2.7913a4.4944 4.4944 0 0 1-.6765 8.1042v-5.6772a.79.79 0 0 0-.407-.667zm2.0107-3.0231l-.142-.0852-4.7735-2.7818a.7759.7759 0 0 0-.7854 0L9.409 9.2297V6.8974a.0662.0662 0 0 1 .0284-.0615l4.8303-2.7866a4.4992 4.4992 0 0 1 6.6802 4.66zM8.3065 12.863l-2.02-1.1638a.0804.0804 0 0 1-.038-.0567V6.0742a4.4992 4.4992 0 0 1 7.3757-3.4537l-.142.0805L8.704 5.459a.7948.7948 0 0 0-.3927.6813zm1.0976-2.3654l2.602-1.4998 2.6069 1.4998v2.9994l-2.5974 1.5-2.6067-1.4997z" />
                          </svg>
                        </div>
                        <div>
                          <p className="font-medium">Microsoft Teams</p>
                          <p className="text-sm text-muted-foreground">
                            Integration for virtual classes and meetings
                          </p>
                        </div>
                      </div>
                    </div>
                    <Switch 
                      id="teams-integration" 
                      checked={!!settings.teamsIntegration}
                      onCheckedChange={(val) => handleUpdateSetting("teamsIntegration", val)}
                    />
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <div className="space-y-0.5 flex-1">
                      <div className="flex items-center gap-2">
                        <div className="bg-red-100 p-2 rounded-md">
                          <svg className="h-6 w-6 text-red-600" fill="currentColor" viewBox="0 0 24 24">
                            <path d="M23.5 6.2c-.3-1.1-1.1-1.9-2.2-2.2C19.5 3.5 12 3.5 12 3.5s-7.5 0-9.3.5c-1.1.3-1.9 1.1-2.2 2.2C0 8 0 12 0 12s0 4 .5 5.8c.3 1.1 1.1 1.9 2.2 2.2 1.8.5 9.3.5 9.3.5s7.5 0 9.3-.5c1.1-.3 1.9-1.1 2.2-2.2C24 16 24 12 24 12s0-4-.5-5.8zm-13.6 9.4V8.4l6.2 3.6-6.2 3.6z" />
                          </svg>
                        </div>
                        <div>
                          <p className="font-medium">YouTube</p>
                          <p className="text-sm text-muted-foreground">
                            Integration for lecture videos and tutorials
                          </p>
                        </div>
                      </div>
                    </div>
                    <Switch 
                      id="youtube-integration" 
                      checked={settings.youtubeIntegration !== false}
                      onCheckedChange={(val) => handleUpdateSetting("youtubeIntegration", val)}
                    />
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <div className="space-y-0.5 flex-1">
                      <div className="flex items-center gap-2">
                        <div className="bg-orange-100 p-2 rounded-md">
                          <svg className="h-6 w-6 text-orange-600" fill="currentColor" viewBox="0 0 24 24">
                            <path d="M6.496 22.004h10.942v-1.859h-10.94v1.859zm0-18.922l7.91 8.607 7.91-8.607h-15.82zm-3.85 2.171h23.586v17.582h-23.586v-17.582z" />
                          </svg>
                        </div>
                        <div>
                          <p className="font-medium">Plagiarism Detection</p>
                          <p className="text-sm text-muted-foreground">
                            Tools to detect and prevent academic plagiarism
                          </p>
                        </div>
                      </div>
                    </div>
                    <Switch 
                      id="plagiarism-integration" 
                      checked={settings.plagiarismIntegration !== false}
                      onCheckedChange={(val) => handleUpdateSetting("plagiarismIntegration", val)}
                    />
                  </div>
                </div>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader>
                <CardTitle>API Access</CardTitle>
                <CardDescription>Manage API keys and access for external integrations</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="api-key">Department API Key</Label>
                  <div className="flex gap-2">
                    <Input id="api-key" type="password" value={settings.apiKey || "sk_test_placeholder_key"} readOnly />
                    <Button variant="outline">Regenerate</Button>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    This key provides access to the department portal API. Keep it secure and don't share it.
                  </p>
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