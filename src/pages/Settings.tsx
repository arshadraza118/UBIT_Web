
import React from "react";
import Layout from "@/components/layout/Layout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { useRole } from "@/contexts/RoleContext";
import { useTheme } from "@/contexts/ThemeContext";
import { useToast } from "@/hooks/use-toast";
import { Palette, Brush, Droplet } from "lucide-react";

const Settings = () => {
  const { role, setRole } = useRole();
  const { theme, setTheme } = useTheme();
  const { toast } = useToast();

  const handleRoleChange = (newRole: "student" | "teacher" | "admin") => {
    setRole(newRole);
    toast({
      title: "Role Updated",
      description: `You are now viewing the portal as a ${newRole}.`,
    });
  };

  const handleThemeChange = (newTheme: "department" | "classic" | "modern") => {
    setTheme(newTheme);
    toast({
      title: "Theme Updated",
      description: `The application theme has been changed to ${newTheme}.`,
    });
  };

  return (
    <Layout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Settings</h1>
          <p className="text-muted-foreground">
            Manage your account settings and preferences
          </p>
        </div>
        
        <Card>
          <CardHeader>
            <CardTitle>Role Switcher (Demo Only)</CardTitle>
            <CardDescription>
              Switch between different user roles to view role-specific features
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <div className="text-sm font-medium">Current Role</div>
                <div className="text-xs text-muted-foreground">
                  You are currently viewing as a {role}
                </div>
              </div>
              <Select value={role} onValueChange={handleRoleChange}>
                <SelectTrigger className="w-[180px]">
                  <SelectValue placeholder="Select role" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="student">Student</SelectItem>
                  <SelectItem value="teacher">Teacher</SelectItem>
                  <SelectItem value="admin">Administrator</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader>
            <CardTitle>Account Settings</CardTitle>
            <CardDescription>
              Manage your personal information
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="flex items-center space-x-4">
              <Avatar className="h-16 w-16">
                <AvatarImage src="" />
                <AvatarFallback>JD</AvatarFallback>
              </Avatar>
              <div className="space-y-1">
                <h3 className="font-medium">John Doe</h3>
                <div className="text-sm text-muted-foreground">john.doe@university.edu</div>
                <div className="flex space-x-2">
                  <Badge variant="outline">Student ID: S12345</Badge>
                  <Badge variant="outline">Computer Science</Badge>
                </div>
              </div>
            </div>
            
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <div className="text-sm font-medium">Email Notifications</div>
                <div className="text-xs text-muted-foreground">
                  Receive email notifications about your courses
                </div>
              </div>
              <Switch defaultChecked />
            </div>
            
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <div className="text-sm font-medium">SMS Notifications</div>
                <div className="text-xs text-muted-foreground">
                  Receive text message alerts for important updates
                </div>
              </div>
              <Switch />
            </div>
            
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <div className="text-sm font-medium">Two-Factor Authentication</div>
                <div className="text-xs text-muted-foreground">
                  Add an extra layer of security to your account
                </div>
              </div>
              <Switch />
            </div>
            
            <Button>Save Changes</Button>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader>
            <CardTitle>Theme Settings</CardTitle>
            <CardDescription>
              Customize your interface appearance
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-3 gap-4">
              <Card 
                className={`border-2 cursor-pointer transition-all ${
                  theme === 'department' ? 'border-primary ring-2 ring-primary ring-opacity-50' : 'border'
                }`}
                onClick={() => handleThemeChange('department')}
              >
                <CardContent className="p-4 flex flex-col items-center justify-center h-32">
                  <Palette className="h-8 w-8 text-primary mb-2" />
                  <span className="text-sm font-medium">Department Theme</span>
                </CardContent>
              </Card>
              
              <Card 
                className={`border-2 cursor-pointer transition-all ${
                  theme === 'classic' ? 'border-primary ring-2 ring-primary ring-opacity-50' : 'border'
                }`}
                onClick={() => handleThemeChange('classic')}
              >
                <CardContent className="p-4 flex flex-col items-center justify-center h-32">
                  <Brush className="h-8 w-8 text-blue-500 mb-2" />
                  <span className="text-sm font-medium">Classic Theme</span>
                </CardContent>
              </Card>
              
              <Card 
                className={`border-2 cursor-pointer transition-all ${
                  theme === 'modern' ? 'border-primary ring-2 ring-primary ring-opacity-50' : 'border'
                }`}
                onClick={() => handleThemeChange('modern')}
              >
                <CardContent className="p-4 flex flex-col items-center justify-center h-32">
                  <Droplet className="h-8 w-8 text-purple-500 mb-2" />
                  <span className="text-sm font-medium">Modern Theme</span>
                </CardContent>
              </Card>
            </div>
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
};

export default Settings;
