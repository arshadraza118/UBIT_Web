import React, { useState, useEffect, useRef } from "react";
import Layout from "@/components/layout/Layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";
import { Search, Send, Loader2, MessageSquareOff, ChevronLeft } from "lucide-react";
import api from "@/lib/api";
import { toast } from "sonner";
import { useAuth } from "@/contexts/AuthContext";
import { format, isToday, isYesterday, isSameDay } from "date-fns";
import { cn } from "@/lib/utils";

const Messages = () => {
  const { userId } = useAuth();
  const [contacts, setContacts] = useState<any[]>([]);
  const [activeContact, setActiveContact] = useState<string | null>(null);
  const [messages, setMessages] = useState<any[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [newMessage, setNewMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [messagesLoading, setMessagesLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  
  const fetchContacts = async (silent = false) => {
    try {
      if (!silent) setLoading(true);
      const response = await api.get("/messages/contacts");
      setContacts(response.data);
    } catch (error) {
      console.error("Error fetching contacts:", error);
    } finally {
      if (!silent) setLoading(false);
    }
  };

  const fetchMessages = async (contactId: string, silent = false) => {
    try {
      if (!silent) setMessagesLoading(true);
      const response = await api.get(`/messages/${contactId}`);
      setMessages(response.data);
      
      // If we received new messages, we should refresh contacts to update unread counts
      if (response.data.some((m: any) => !m.isRead && m.receiver === userId)) {
        fetchContacts(true);
      }
    } catch (error) {
      console.error("Error fetching messages:", error);
    } finally {
      if (!silent) setMessagesLoading(false);
    }
  };

  useEffect(() => {
    fetchContacts();
    const interval = setInterval(() => fetchContacts(true), 10000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (activeContact) {
      fetchMessages(activeContact);
      const interval = setInterval(() => fetchMessages(activeContact, true), 5000);
      return () => clearInterval(interval);
    } else {
      setMessages([]);
    }
  }, [activeContact]);

  useEffect(() => {
    // Scroll to bottom whenever messages change
    if (scrollRef.current) {
      scrollRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, messagesLoading]);

  const handleSend = async () => {
    if (!newMessage.trim() || !activeContact) return;
    
    const text = newMessage;
    const tempId = Date.now().toString();
    
    // 1. Optimistic Update: Add message to UI immediately
    const optimisticMessage = {
      _id: tempId,
      sender: userId,
      receiver: activeContact,
      text: text,
      createdAt: new Date().toISOString(),
      sending: true // Local flag
    };
    
    setMessages(prev => [...prev, optimisticMessage]);
    setNewMessage(""); 
    
    try {
      const response = await api.post("/messages", {
        receiverId: activeContact,
        text
      });
      
      // 2. Replace optimistic message with real one from server
      setMessages(prev => prev.map(m => m._id === tempId ? response.data : m));
      fetchContacts(true); 
    } catch (error) {
      toast.error("Failed to send message");
      // 3. Remove failed message and restore text
      setMessages(prev => prev.filter(m => m._id !== tempId));
      setNewMessage(text);
    }
  };

  const getInitials = (name: string) => {
    if (!name) return "U";
    return name.split(' ').map(n => n[0]).join('').toUpperCase();
  };

  const formatMessageTime = (date: string) => {
    return format(new Date(date), 'h:mm a');
  };

  const formatDividerDate = (date: string) => {
    const d = new Date(date);
    if (isToday(d)) return "Today";
    if (isYesterday(d)) return "Yesterday";
    return format(d, 'MMMM d, yyyy');
  };

  const filteredContacts = contacts.filter(contact => 
    contact.name.toLowerCase().includes(searchQuery.toLowerCase())
  );
  
  const activeContactData = activeContact ? contacts.find(c => c._id === activeContact) : null;

  const renderMessageGroups = () => {
    const groups: { [key: string]: any[] } = {};
    
    messages.forEach(msg => {
      const dateKey = format(new Date(msg.createdAt), 'yyyy-MM-dd');
      if (!groups[dateKey]) groups[dateKey] = [];
      groups[dateKey].push(msg);
    });

    return Object.keys(groups).map(date => (
      <div key={date} className="space-y-4">
        <div className="flex justify-center my-4">
          <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground bg-muted px-2 py-1 rounded">
            {formatDividerDate(date)}
          </span>
        </div>
        {groups[date].map((message) => (
          <div 
            key={message._id} 
            className={cn("flex", message.sender === userId ? 'justify-end' : 'justify-start')}
          >
            <div 
              className={cn(
                "max-w-[80%] rounded-2xl px-4 py-2 shadow-sm",
                message.sender === userId 
                  ? 'bg-primary text-primary-foreground rounded-tr-none' 
                  : 'bg-card border rounded-tl-none',
                message.sending && 'opacity-70 italic'
              )}
            >
              <p className="text-sm leading-relaxed">{message.text}</p>
              <p className={cn(
                "text-[10px] mt-1 text-right opacity-70 font-medium",
                message.sender === userId ? 'text-primary-foreground' : 'text-muted-foreground'
              )}>
                {message.sending ? "Sending..." : formatMessageTime(message.createdAt)}
              </p>
            </div>
          </div>
        ))}
      </div>
    ));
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
      <div className="h-[calc(100vh-120px)] flex flex-col">
        <div className="mb-4">
          <h1 className="text-3xl font-bold tracking-tight">Messages</h1>
          <p className="text-muted-foreground">Secure communication within the university</p>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-12 gap-0 border rounded-xl overflow-hidden bg-background flex-1 shadow-sm">
          {/* Contacts Sidebar */}
          <div className={cn(
            "md:col-span-4 lg:col-span-3 border-r flex flex-col bg-muted/30",
            activeContact ? "hidden md:flex" : "flex"
          )}>
            <div className="p-4 bg-background">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search chats..."
                  className="pl-9 bg-muted/50 border-none focus-visible:ring-1"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
            </div>
            
            <ScrollArea className="flex-1">
              <div className="p-2 space-y-1">
                {filteredContacts.length === 0 ? (
                  <div className="text-center py-10 px-4">
                    <p className="text-sm text-muted-foreground">No contacts found</p>
                  </div>
                ) : (
                  filteredContacts.map((contact) => (
                    <button 
                      key={contact._id}
                      onClick={() => setActiveContact(contact._id)}
                      className={cn(
                        "w-full flex items-center gap-3 p-3 rounded-lg transition-all text-left",
                        activeContact === contact._id 
                          ? 'bg-background shadow-sm ring-1 ring-border' 
                          : 'hover:bg-background/50'
                      )}
                    >
                      <div className="relative flex-shrink-0">
                        <Avatar className="h-11 w-11 border-2 border-background">
                          <AvatarFallback className="bg-primary/5 text-primary font-semibold">
                            {getInitials(contact.name)}
                          </AvatarFallback>
                        </Avatar>
                        {contact.unreadCount > 0 && (
                          <span className="absolute -top-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full bg-primary text-[10px] font-bold text-primary-foreground border-2 border-background">
                            {contact.unreadCount}
                          </span>
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex justify-between items-baseline mb-0.5">
                          <p className="text-sm font-semibold truncate">{contact.name}</p>
                          {contact.lastMessageTime && (
                            <span className="text-[10px] text-muted-foreground font-medium">
                              {isToday(new Date(contact.lastMessageTime)) 
                                ? format(new Date(contact.lastMessageTime), 'h:mm a')
                                : format(new Date(contact.lastMessageTime), 'MMM d')}
                            </span>
                          )}
                        </div>
                        <p className={cn(
                          "text-xs truncate",
                          contact.unreadCount > 0 ? "text-foreground font-bold" : "text-muted-foreground"
                        )}>
                          {contact.lastMessage || `Start a conversation with ${contact.role}`}
                        </p>
                      </div>
                    </button>
                  ))
                )}
              </div>
            </ScrollArea>
          </div>
          
          {/* Chat Window */}
          <div className={cn(
            "md:col-span-8 lg:col-span-9 flex flex-col bg-background",
            !activeContact ? "hidden md:flex" : "flex"
          )}>
            {activeContact ? (
              <>
                <div className="p-4 border-b flex items-center justify-between bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 sticky top-0 z-10">
                  <div className="flex items-center gap-3">
                    <Button 
                      variant="ghost" 
                      size="icon" 
                      className="md:hidden -ml-2"
                      onClick={() => setActiveContact(null)}
                    >
                      <ChevronLeft className="h-5 w-5" />
                    </Button>
                    <Avatar className="h-10 w-10">
                      <AvatarFallback className="bg-primary/5 text-primary font-bold">
                        {getInitials(activeContactData?.name)}
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex flex-col">
                      <p className="text-sm font-bold leading-none mb-1">{activeContactData?.name}</p>
                      <div className="flex items-center gap-1.5">
                        <span className="relative flex h-2 w-2">
                          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                          <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500"></span>
                        </span>
                        <p className="text-[10px] text-muted-foreground font-medium capitalize">
                          {activeContactData?.role} • Online
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="flex-1 overflow-hidden relative bg-muted/5">
                  <ScrollArea className="h-full px-4">
                    <div className="py-6 max-w-3xl mx-auto">
                      {messages.length === 0 && !messagesLoading ? (
                        <div className="flex flex-col items-center justify-center py-20 text-center space-y-3">
                          <div className="h-16 w-16 rounded-full bg-muted flex items-center justify-center">
                            <MessageSquareOff className="h-8 w-8 text-muted-foreground/50" />
                          </div>
                          <div className="space-y-1">
                            <p className="text-sm font-semibold">No messages yet</p>
                            <p className="text-xs text-muted-foreground">Send a message to start the conversation with {activeContactData?.name}.</p>
                          </div>
                        </div>
                      ) : (
                        renderMessageGroups()
                      )}
                      <div ref={scrollRef} className="h-4" />
                    </div>
                  </ScrollArea>
                  
                  {messagesLoading && messages.length === 0 && (
                    <div className="absolute inset-0 flex items-center justify-center bg-background/50 backdrop-blur-sm">
                      <div className="flex flex-col items-center gap-2">
                        <Loader2 className="h-8 w-8 animate-spin text-primary" />
                        <p className="text-xs font-medium text-muted-foreground">Loading chat...</p>
                      </div>
                    </div>
                  )}
                </div>

                <div className="p-4 border-t bg-background">
                  <form 
                    onSubmit={(e) => { e.preventDefault(); handleSend(); }}
                    className="flex gap-2 max-w-3xl mx-auto"
                  >
                    <Input
                      placeholder={`Message ${activeContactData?.name?.split(' ')[0]}...`}
                      className="bg-muted/50 border-none focus-visible:ring-1"
                      value={newMessage}
                      onChange={(e) => setNewMessage(e.target.value)}
                    />
                    <Button type="submit" disabled={!newMessage.trim()} className="px-6">
                      <Send className="h-4 w-4 mr-2" />
                      Send
                    </Button>
                  </form>
                </div>
              </>
            ) : (
              <div className="flex flex-col items-center justify-center h-full text-center p-8 bg-muted/5">
                <div className="h-20 w-20 rounded-3xl bg-primary/5 flex items-center justify-center mb-6 shadow-inner">
                  <Send className="h-10 w-10 text-primary opacity-40 -rotate-12" />
                </div>
                <h3 className="text-xl font-bold mb-2">Select a Conversation</h3>
                <p className="text-muted-foreground max-w-[280px] text-sm leading-relaxed">
                  Choose a contact from the left to start messaging. Your conversations are private and secure.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default Messages;
