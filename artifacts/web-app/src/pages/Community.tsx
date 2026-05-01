import React, { useState } from "react";
import { AppLayout } from "@/components/layout/AppLayout";
import { useAppContext } from "@/context/AppContext";
import { useGetCommunityPosts, useCreateCommunityPost, getGetCommunityPostsQueryKey } from "@workspace/api-client-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Loader2, MessageSquare, Plus } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { Link } from "wouter";

const CATEGORIES = [
  { id: "all", label: "All Topics" },
  { id: "general", label: "General" },
  { id: "progress", label: "Progress" },
  { id: "nutrition", label: "Nutrition" },
  { id: "supplements", label: "Supplements" },
  { id: "labs", label: "Labs" },
  { id: "workouts", label: "Workouts" },
];

export default function Community() {
  const { state } = useAppContext();
  const { profile, userId } = state;
  const { toast } = useToast();
  
  const [category, setCategory] = useState("all");
  const [isOpen, setIsOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [newPostCategory, setNewPostCategory] = useState("general");

  const queryParams = category === "all" ? {} : { category };
  const { data: posts, isLoading, refetch } = useGetCommunityPosts(queryParams, {
    query: {
      refetchInterval: 30000,
      queryKey: getGetCommunityPostsQueryKey(queryParams),
    }
  });

  const createPost = useCreateCommunityPost();

  const handleCreatePost = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !content || !profile) return;

    createPost.mutate({
      data: {
        userId,
        username: profile.name,
        title,
        content,
        category: newPostCategory as any,
      }
    }, {
      onSuccess: () => {
        toast({ title: "Post created successfully!" });
        setIsOpen(false);
        setTitle("");
        setContent("");
        refetch();
      },
      onError: () => {
        toast({ title: "Failed to create post", variant: "destructive" });
      }
    });
  };

  const getCategoryColor = (cat: string) => {
    switch (cat) {
      case 'progress': return 'bg-green-100 text-green-700';
      case 'nutrition': return 'bg-orange-100 text-orange-700';
      case 'supplements': return 'bg-blue-100 text-blue-700';
      case 'labs': return 'bg-purple-100 text-purple-700';
      case 'workouts': return 'bg-rose-100 text-rose-700';
      default: return 'bg-gray-100 text-gray-700';
    }
  };

  return (
    <AppLayout>
      <div className="px-6 py-8 space-y-6 animate-in fade-in duration-300">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Community</h1>
            <p className="text-muted-foreground flex items-center">
              <span className="w-2 h-2 rounded-full bg-accent mr-2 animate-pulse"></span>
              Live Discussions
            </p>
          </div>
          
          <Dialog open={isOpen} onOpenChange={setIsOpen}>
            <DialogTrigger asChild>
              <Button size="icon" className="h-10 w-10 rounded-full shadow-md"><Plus className="h-5 w-5" /></Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-md">
              <DialogHeader>
                <DialogTitle>Create Post</DialogTitle>
              </DialogHeader>
              <form onSubmit={handleCreatePost} className="space-y-4">
                <div className="space-y-2">
                  <Select value={newPostCategory} onValueChange={setNewPostCategory}>
                    <SelectTrigger><SelectValue placeholder="Category" /></SelectTrigger>
                    <SelectContent>
                      {CATEGORIES.filter(c => c.id !== "all").map(c => (
                        <SelectItem key={c.id} value={c.id}>{c.label}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <Input placeholder="Title" value={title} onChange={e => setTitle(e.target.value)} maxLength={100} />
                <Textarea 
                  placeholder="Share your thoughts, questions, or progress..." 
                  className="min-h-[150px] resize-none"
                  value={content}
                  onChange={e => setContent(e.target.value)}
                />
                <Button type="submit" className="w-full" disabled={!title || !content || createPost.isPending}>
                  {createPost.isPending ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
                  Post to Community
                </Button>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        <div className="flex overflow-x-auto pb-2 -mx-6 px-6 space-x-2 no-scrollbar">
          {CATEGORIES.map(c => (
            <button
              key={c.id}
              onClick={() => setCategory(c.id)}
              className={`px-4 py-1.5 rounded-full text-sm font-medium whitespace-nowrap transition-colors ${
                category === c.id ? 'bg-primary text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              {c.label}
            </button>
          ))}
        </div>

        <div className="space-y-4 pb-8">
          {isLoading ? (
            <div className="flex justify-center py-12">
              <Loader2 className="w-8 h-8 animate-spin text-primary/50" />
            </div>
          ) : !posts || posts.length === 0 ? (
            <div className="text-center py-12 bg-gray-50 rounded-xl border border-dashed border-border">
              <MessageSquare className="w-12 h-12 text-muted-foreground/30 mx-auto mb-3" />
              <h3 className="text-lg font-medium">No posts yet</h3>
              <p className="text-muted-foreground text-sm">Be the first to start a discussion in this category.</p>
            </div>
          ) : (
            posts.map(post => (
              <Link key={post.id} href={`/community/${post.id}`}>
                <Card className="hover:shadow-md transition-shadow cursor-pointer border-border/60">
                  <CardContent className="p-4">
                    <div className="flex justify-between items-start mb-2">
                      <div className="flex items-center space-x-2">
                        <div className="w-8 h-8 rounded-full bg-primary/10 text-primary flex items-center justify-center font-bold text-sm">
                          {post.username.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <p className="text-sm font-medium leading-none">{post.username}</p>
                          <p className="text-[10px] text-muted-foreground mt-0.5">{new Date(post.createdAt).toLocaleDateString()}</p>
                        </div>
                      </div>
                      <span className={`text-[10px] font-medium px-2 py-0.5 rounded-full capitalize ${getCategoryColor(post.category)}`}>
                        {post.category}
                      </span>
                    </div>
                    
                    <h3 className="font-semibold mt-3 mb-1 line-clamp-1">{post.title}</h3>
                    <p className="text-sm text-muted-foreground line-clamp-2">{post.content}</p>
                    
                    <div className="flex items-center mt-4 text-muted-foreground text-xs font-medium">
                      <MessageSquare className="w-3.5 h-3.5 mr-1" />
                      {post.repliesCount || 0} Replies
                    </div>
                  </CardContent>
                </Card>
              </Link>
            ))
          )}
        </div>
      </div>
    </AppLayout>
  );
}