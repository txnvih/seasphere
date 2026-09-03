import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Header } from '@/components/Header';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { supabase } from '@/integrations/supabase/client';
import { useCities } from '@/hooks/useCityData';
import { toast } from 'sonner';
import { ArrowLeft, Send, AlertTriangle, MessageSquare, Loader2, LogOut } from 'lucide-react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import type { User } from '@supabase/supabase-js';

const pollutionTypes = ['Plastic Waste', 'Oil Spill', 'Algal Bloom', 'Sewage', 'Chemical Runoff', 'Industrial Waste', 'Other'];
const severityLevels = ['low', 'moderate', 'high', 'critical'];

const severityColors: Record<string, string> = {
  low: 'bg-green-500/20 text-green-400',
  moderate: 'bg-yellow-500/20 text-yellow-400',
  high: 'bg-orange-500/20 text-orange-400',
  critical: 'bg-red-500/20 text-red-400',
};

const Community = () => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const { data: cities } = useCities();

  // Report form state
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [cityId, setCityId] = useState('');
  const [pollutionType, setPollutionType] = useState('');
  const [severity, setSeverity] = useState('moderate');
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const [activeTab, setActiveTab] = useState<'report' | 'chat'>('report');
  const [chatMessage, setChatMessage] = useState('');
  const [chatSubmitting, setChatSubmitting] = useState(false);

  useEffect(() => {
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_, session) => {
      setUser(session?.user ?? null);
      setLoading(false);
    });
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null);
      setLoading(false);
    });
    return () => subscription.unsubscribe();
  }, []);

  const { data: messages, isLoading: messagesLoading } = useQuery({
    queryKey: ['community-messages'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('community_messages')
        .select('*, profiles(display_name)')
        .order('created_at', { ascending: true })
        .limit(100);
      if (error) throw error;
      return data;
    },
  });

  // Realtime subscription for messages
  useEffect(() => {
    const messageChannel = supabase
      .channel('community-messages-realtime')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'community_messages' }, () => {
        queryClient.invalidateQueries({ queryKey: ['community-messages'] });
      })
      .subscribe();
    return () => { supabase.removeChannel(messageChannel); };
  }, [queryClient]);

  const handleSubmitReport = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) { navigate('/auth'); return; }
    setSubmitting(true);

    try {
      let imageUrl: string | null = null;

      if (imageFile) {
        const ext = imageFile.name.split('.').pop();
        const path = `${user.id}/${Date.now()}.${ext}`;
        const { error: uploadErr } = await supabase.storage.from('city-reports').upload(path, imageFile);
        if (uploadErr) throw uploadErr;
        const { data: urlData } = supabase.storage.from('city-reports').getPublicUrl(path);
        imageUrl = urlData.publicUrl;
      }

      const { error } = await supabase.from('pollution_reports').insert({
        user_id: user.id,
        city_id: cityId || null,
        title,
        description,
        pollution_type: pollutionType,
        severity,
        image_url: imageUrl,
      });

      if (error) throw error;
      toast.success('Report submitted successfully!');
      setTitle(''); setDescription(''); setCityId(''); setPollutionType(''); setImageFile(null);
    } catch (err: any) {
      toast.error(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) { navigate('/auth'); return; }
    if (!chatMessage.trim()) return;

    setChatSubmitting(true);
    try {
      const { error } = await supabase.from('community_messages').insert({
        user_id: user.id,
        content: chatMessage.trim(),
      });
      if (error) throw error;
      setChatMessage('');
      queryClient.invalidateQueries({ queryKey: ['community-messages'] });
    } catch (err: any) {
      toast.error(err.message);
    } finally {
      setChatSubmitting(false);
    }
  };

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    setUser(null);
  };

  if (loading) return (
    <div className="min-h-screen bg-background flex items-center justify-center">
      <Loader2 className="w-8 h-8 animate-spin text-primary" />
    </div>
  );

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="pt-20 pb-12 container mx-auto px-4 max-w-4xl">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <Button variant="outline" size="sm" asChild>
              <Link to="/" className="gap-2"><ArrowLeft className="w-4 h-4" /> Back</Link>
            </Button>
            <h2 className="text-2xl font-display font-bold text-foreground">
              Community <span className="text-primary">Hub</span>
            </h2>
          </div>
          {user ? (
            <div className="flex items-center gap-2">
              <span className="text-sm text-muted-foreground hidden sm:inline">{user.email}</span>
              <Button variant="ghost" size="sm" onClick={handleSignOut}><LogOut className="w-4 h-4" /></Button>
            </div>
          ) : (
            <Button size="sm" asChild><Link to="/auth">Sign In</Link></Button>
          )}
        </div>

        <div className="flex flex-col sm:flex-row gap-2 mt-4">
          <button
            type="button"
            className={`flex-1 rounded-full px-4 py-3 text-sm font-semibold transition ${activeTab === 'report' ? 'bg-primary text-foreground' : 'bg-card/80 text-muted-foreground'}`}
            onClick={() => setActiveTab('report')}
          >
            Submit Report
          </button>
          <button
            type="button"
            className={`flex-1 rounded-full px-4 py-3 text-sm font-semibold transition ${activeTab === 'chat' ? 'bg-primary text-foreground' : 'bg-card/80 text-muted-foreground'}`}
            onClick={() => setActiveTab('chat')}
          >
            Community Chat
          </button>
        </div>

        {activeTab === 'report' ? (
          <div className="mt-6">
            {!user ? (
              <Card><CardContent className="p-8 text-center">
                <p className="text-muted-foreground mb-4">Sign in to submit a pollution report</p>
                <Button asChild><Link to="/auth">Sign In</Link></Button>
              </CardContent></Card>
            ) : (
              <Card>
                <CardHeader><CardTitle className="flex items-center gap-2"><AlertTriangle className="w-5 h-5 text-primary" /> Report Pollution</CardTitle></CardHeader>
                <CardContent>
                  <form onSubmit={handleSubmitReport} className="space-y-4">
                    <div className="space-y-2">
                      <Label>Title</Label>
                      <Input placeholder="Brief title of the pollution" value={title} onChange={e => setTitle(e.target.value)} required />
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label>City</Label>
                        <Select value={cityId} onValueChange={setCityId}>
                          <SelectTrigger><SelectValue placeholder="Select city" /></SelectTrigger>
                          <SelectContent>
                            {cities?.map(c => (
                              <SelectItem key={c.id} value={c.id}>{c.name}, {c.state}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-2">
                        <Label>Pollution Type</Label>
                        <Select value={pollutionType} onValueChange={setPollutionType}>
                          <SelectTrigger><SelectValue placeholder="Select type" /></SelectTrigger>
                          <SelectContent>
                            {pollutionTypes.map(t => <SelectItem key={t} value={t}>{t}</SelectItem>)}
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label>Severity</Label>
                      <Select value={severity} onValueChange={setSeverity}>
                        <SelectTrigger><SelectValue /></SelectTrigger>
                        <SelectContent>
                          {severityLevels.map(s => <SelectItem key={s} value={s} className="capitalize">{s}</SelectItem>)}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label>Description</Label>
                      <Textarea placeholder="Describe the pollution in detail..." value={description} onChange={e => setDescription(e.target.value)} required rows={4} />
                    </div>
                    <div className="space-y-2">
                      <Label>Photo (optional)</Label>
                      <Input type="file" accept="image/*" onChange={e => setImageFile(e.target.files?.[0] || null)} />
                    </div>
                    <Button type="submit" className="w-full gap-2" disabled={submitting}>
                      {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                      Submit Report
                    </Button>
                  </form>
                </CardContent>
              </Card>
            )}
          </div>
        ) : (
          <div className="mt-6">
            <Card>
              <CardHeader><CardTitle className="text-lg flex items-center gap-2"><MessageSquare className="w-5 h-5 text-primary" /> Community Chat</CardTitle></CardHeader>
              <CardContent className="p-0">
                <div className="max-h-[420px] overflow-y-auto p-4 space-y-3 border-b border-border">
                  {messagesLoading ? (
                    <div className="text-center py-8"><Loader2 className="w-6 h-6 animate-spin mx-auto text-primary" /></div>
                  ) : messages?.length === 0 ? (
                    <div className="text-center text-sm text-muted-foreground">No messages yet. Start the conversation.</div>
                  ) : (
                    messages.map((message: any) => (
                      <div key={message.id} className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-semibold text-foreground">{message.profiles?.display_name || 'Member'}</span>
                          <span className="text-[11px] text-muted-foreground">{new Date(message.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                        </div>
                        <div className="rounded-2xl border border-border bg-card p-3 text-sm text-muted-foreground">
                          {message.content}
                        </div>
                      </div>
                    ))
                  )}
                </div>
                <div className="p-4">
                  {!user ? (
                    <div className="text-center py-6">
                      <p className="text-sm text-muted-foreground mb-4">Sign in to chat with the community.</p>
                      <Button asChild><Link to="/auth">Sign In</Link></Button>
                    </div>
                  ) : (
                    <form onSubmit={handleSendMessage} className="flex flex-col gap-3">
                      <Textarea
                        placeholder="Write a message to the community..."
                        value={chatMessage}
                        onChange={e => setChatMessage(e.target.value)}
                        rows={3}
                      />
                      <Button type="submit" className="w-full gap-2" disabled={chatSubmitting || !chatMessage.trim()}>
                        {chatSubmitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                        Send Message
                      </Button>
                    </form>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        )}
      </main>
    </div>  );
};

export default Community;
