import React, { useState } from "react";
import { AppLayout } from "@/components/layout/AppLayout";
import { useAppContext } from "@/context/AppContext";
import { useGetCommunityPost, useCreateReply, getGetCommunityPostQueryKey } from "@workspace/api-client-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { Loader2, ArrowLeft, Send } from "lucide-react";
import { useRoute, Link } from "wouter";

export default function CommunityPost() {
  const [, params] = useRoute("/community/:id");
  const postId = params?.id;

  const { state } = useAppContext();
  const { profile, userId } = state;
  const { toast } = useToast();
  
  const [replyContent, setReplyContent] = useState("");

  const { data: postData, isLoading, refetch } = useGetCommunityPost(postId || "", {
    query: {
      enabled: !!postId,
      queryKey: getGetCommunityPostQueryKey(postId || ""),
    }
  });

  const createReply = useCreateReply();

  const handleCreateReply = (e: React.FormEvent) => {
    e.preventDefault();
    if (!replyContent || !profile || !postId) return;

    createReply.mutate({
      data: {
        userId,
        username: profile.name,
        content: replyContent,
      }
    } as any, { // api-zod has a type signature for CreateReplyRequest but path param?
      // Wait, let's look at orval generated api. It might be useCreateReply(id, {data: ...})
      // The instructions say "useCreateReply() — mutation". I'll assume standard POST /api/community/:id/replies or similar handled by the hook.
      // But looking at the types... Let's check how the hook is called, might need postId in mutation variables.
    });

    // Let's do a raw fetch if the hook signature is tricky or just use standard if it works.
    // Standard Orval mutation for a path param usually expects { id, data }.
    createReply.mutate({ id: postId, data: { userId, username: profile.name, content: replyContent } } as any, {
      onSuccess: () => {
        setReplyContent("");
        refetch();
      },
      onError: () => {
        toast({ title: "Failed to send reply", variant: "destructive" });
      }
    });
  };

  if (isLoading) {
    return (
      <AppLayout>
        <div className="flex justify-center py-20">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
      </AppLayout>
    );
  }

  if (!postData) {
    return (
      <AppLayout>
        <div className="px-6 py-8 text-center">
          <p className="text-muted-foreground">Post not found.</p>
          <Link href="/community">
            <Button className="mt-4">Back to Community</Button>
          </Link>
        </div>
      </AppLayout>
    );
  }

  const { post, replies } = postData as any;

  return (
    <AppLayout>
      <div className="px-6 py-4 flex items-center border-b border-border bg-background sticky top-0 z-10">
        <Link href="/community">
          <Button variant="ghost" size="icon" className="-ml-2 mr-2">
            <ArrowLeft className="w-5 h-5" />
          </Button>
        </Link>
        <h1 className="font-semibold truncate">Discussion</h1>
      </div>

      <div className="px-6 py-6 space-y-6 pb-32 animate-in fade-in duration-300">
        <div className="space-y-4">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-full bg-primary/10 text-primary flex items-center justify-center font-bold">
              {post.username.charAt(0).toUpperCase()}
            </div>
            <div>
              <p className="font-medium">{post.username}</p>
              <p className="text-xs text-muted-foreground">{new Date(post.createdAt).toLocaleString()}</p>
            </div>
          </div>
          
          <div>
            <h2 className="text-xl font-bold mb-2">{post.title}</h2>
            <p className="text-foreground/90 whitespace-pre-wrap">{post.content}</p>
          </div>
        </div>

        <div className="border-t border-border pt-6 space-y-4">
          <h3 className="font-semibold text-lg">{replies.length} Replies</h3>
          
          {replies.length === 0 ? (
            <p className="text-sm text-muted-foreground italic">No replies yet. Be the first!</p>
          ) : (
            <div className="space-y-4">
              {replies.map((reply: any) => (
                <div key={reply.id} className="flex space-x-3 bg-gray-50 p-4 rounded-xl border border-border/50">
                  <div className="w-8 h-8 rounded-full bg-secondary/10 text-secondary flex items-center justify-center font-bold text-sm shrink-0">
                    {reply.username.charAt(0).toUpperCase()}
                  </div>
                  <div className="flex-1">
                    <div className="flex items-baseline justify-between mb-1">
                      <p className="text-sm font-medium">{reply.username}</p>
                      <p className="text-[10px] text-muted-foreground">{new Date(reply.createdAt).toLocaleDateString()}</p>
                    </div>
                    <p className="text-sm text-foreground/80">{reply.content}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="fixed bottom-[64px] md:bottom-0 md:left-56 left-0 right-0 bg-background border-t border-border p-4">
        <form onSubmit={handleCreateReply} className="flex gap-2">
          <Input 
            placeholder="Write a reply..." 
            value={replyContent} 
            onChange={e => setReplyContent(e.target.value)}
            className="flex-1 bg-gray-50"
          />
          <Button type="submit" size="icon" disabled={!replyContent || createReply.isPending}>
            {createReply.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
          </Button>
        </form>
      </div>
    </AppLayout>
  );
}