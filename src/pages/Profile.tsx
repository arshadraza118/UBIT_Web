import React, { useEffect, useState } from "react";
import Layout from "@/components/layout/Layout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { BookOpen, Mail, MapPin, Phone, User, Loader2, Info } from "lucide-react";
import { useRole } from "@/contexts/RoleContext";
import api from "@/lib/api";
import { toast } from "sonner";
import EditProfileDialog from "@/components/profile/EditProfileDialog";
import SkillMatrix from "@/components/profile/SkillMatrix";

const Profile = () => {
  const { role } = useRole();
  const [user, setUser] = useState<any>(null);
  const [skillData, setSkillData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  
  const fetchProfile = async () => {
    try {
      setLoading(true);
      const [userRes, resultsRes] = await Promise.all([
        api.get("/users/profile"),
        api.get("/results").catch(() => ({ data: { skillMatrix: [] } }))
      ]);
      setUser(userRes.data);
      setSkillData(resultsRes.data.skillMatrix || []);
    } catch (error) {
      console.error("Error fetching profile:", error);
      toast.error("Failed to load profile data");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProfile();
  }, []);
  
  const getInitials = (name: string) => {
    if (!name) return "U";
    return name.split(' ').map(n => n[0]).join('').toUpperCase();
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

  if (!user) return null;

  return (
    <Layout>
      <div className="space-y-6">
        <h1 className="text-3xl font-bold tracking-tight">My Profile</h1>
        <p className="text-muted-foreground">View and manage your profile information</p>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card className="col-span-1 h-fit tech-card">
            <CardHeader className="text-center">
              <div className="flex justify-center mb-4">
                <Avatar className="h-24 w-24 border-2 border-primary/20 shadow-glow">
                  <AvatarImage src={user.avatar} className="object-cover" />
                  <AvatarFallback className="text-3xl bg-primary/5 text-primary">{getInitials(user.name)}</AvatarFallback>
                </Avatar>
              </div>
              <CardTitle className="text-xl mb-1">{user.name}</CardTitle>
              <CardDescription className="flex justify-center items-center gap-1">
                <Badge variant="outline" className="capitalize">{user.role}</Badge>
                <span>•</span>
                <span>{user.department || 'Computer Science'}</span>
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <h3 className="text-sm font-medium mb-2 border-b pb-1">Contact Info</h3>
                <div className="space-y-2">
                  <div className="flex items-center text-sm">
                    <Mail className="mr-2 h-4 w-4 text-muted-foreground flex-shrink-0" />
                    <span className="truncate">{user.email}</span>
                  </div>
                  {user.phone && (
                    <div className="flex items-center text-sm">
                      <Phone className="mr-2 h-4 w-4 text-muted-foreground flex-shrink-0" />
                      <span>{user.phone}</span>
                    </div>
                  )}
                  {user.role === 'student' && user.address && (
                    <div className="flex items-center text-sm">
                      <MapPin className="mr-2 h-4 w-4 text-muted-foreground flex-shrink-0" />
                      <span>{user.address}</span>
                    </div>
                  )}
                  {(user.role === 'teacher' || user.role === 'admin') && user.office && (
                    <div className="flex items-center text-sm">
                      <MapPin className="mr-2 h-4 w-4 text-muted-foreground flex-shrink-0" />
                      <span>{user.office}</span>
                    </div>
                  )}
                </div>
              </div>
              
              <div className="pt-2">
                <EditProfileDialog user={user} onProfileUpdated={fetchProfile} />
              </div>
            </CardContent>
          </Card>
          
          <div className="col-span-1 md:col-span-2 space-y-6">
            {user.role === 'student' && skillData.length > 0 && (
              <SkillMatrix data={skillData} />
            )}
            
            <Card>
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <Info className="h-5 w-5 text-primary" />
                  Biography
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  {user.bio || "No biography provided. Click 'Edit Profile' to add one."}
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Account Details</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-1">
                    <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">User ID</p>
                    <p className="text-sm font-mono">{user._id}</p>
                  </div>
                  
                  <div className="space-y-1">
                    <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Department</p>
                    <p className="text-sm">{user.department || 'Computer Science'}</p>
                  </div>
                  
                  {user.role === 'teacher' && (
                    <div className="space-y-1">
                      <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Office Hours</p>
                      <p className="text-sm">{user.officeHours || 'Not specified'}</p>
                    </div>
                  )}

                  <div className="space-y-1">
                    <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Joined On</p>
                    <p className="text-sm">{new Date(user.createdAt).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {user.role === 'student' && (
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg flex items-center gap-2">
                    <BookOpen className="h-5 w-5 text-primary" />
                    Quick Academic View
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div className="bg-muted/50 p-4 rounded-lg text-center">
                      <p className="text-2xl font-bold text-primary">3.85</p>
                      <p className="text-xs text-muted-foreground uppercase mt-1">Current GPA</p>
                    </div>
                    <div className="bg-muted/50 p-4 rounded-lg text-center">
                      <p className="text-2xl font-bold text-primary">84%</p>
                      <p className="text-xs text-muted-foreground uppercase mt-1">Attendance</p>
                    </div>
                    <div className="bg-muted/50 p-4 rounded-lg text-center">
                      <p className="text-2xl font-bold text-primary">12</p>
                      <p className="text-xs text-muted-foreground uppercase mt-1">Assignments</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default Profile;