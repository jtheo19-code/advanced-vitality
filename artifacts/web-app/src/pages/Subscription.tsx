import React, { useState } from "react";
import { AppLayout } from "@/components/layout/AppLayout";
import { useAppContext } from "@/context/AppContext";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useGetStripeProducts, useCreateCheckout, useGetSubscription, getGetSubscriptionQueryKey } from "@workspace/api-client-react";
import { CheckCircle2, Loader2, ArrowLeft, Star } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { Link, useLocation } from "wouter";

export default function Subscription() {
  const { state, setAuthorized } = useAppContext();
  const { profile, userId } = state;
  const { toast } = useToast();
  const [, setLocation] = useLocation();

  const [email, setEmail] = useState(profile?.name ? `${profile.name.toLowerCase().replace(' ', '')}@example.com` : "");
  const [code, setCode] = useState("");

  const { data: subscription, isLoading: subsLoading } = useGetSubscription({ userId }, {
    query: { enabled: !!userId, queryKey: getGetSubscriptionQueryKey({ userId }) }
  });

  const { data: productsData, isLoading: productsLoading } = useGetStripeProducts();
  const createCheckout = useCreateCheckout();

  const handleSubscribe = (priceId: string) => {
    if (!email) {
      toast({ title: "Email required", variant: "destructive" });
      return;
    }
    
    createCheckout.mutate({
      data: {
        userId,
        email,
        priceId
      }
    }, {
      onSuccess: (data) => {
        window.location.href = data.url;
      },
      onError: () => {
        toast({ title: "Failed to initiate checkout", variant: "destructive" });
      }
    });
  };

  const handleRedeemCode = (e: React.FormEvent) => {
    e.preventDefault();
    if (code === "advancedvitality123") {
      setAuthorized(true);
      toast({ title: "Access code redeemed successfully!" });
      setLocation(profile ? "/home" : "/onboarding");
    } else {
      toast({ title: "Invalid code", variant: "destructive" });
    }
  };

  const isPremium = subscription?.isActive || profile?.isPremium;

  return (
    <AppLayout>
      <div className="px-6 py-4 flex items-center border-b border-border bg-background sticky top-0 z-10">
        <Link href={state.authorized ? "/more" : "/access"}>
          <Button variant="ghost" size="icon" className="-ml-2 mr-2">
            <ArrowLeft className="w-5 h-5" />
          </Button>
        </Link>
        <h1 className="font-semibold">Subscription</h1>
      </div>

      <div className="px-6 py-8 space-y-8 animate-in fade-in duration-300">
        
        {isPremium ? (
          <Card className="bg-primary border-transparent text-primary-foreground text-center py-12">
            <CardContent className="space-y-4">
              <Star className="w-16 h-16 mx-auto text-yellow-300 fill-yellow-300" />
              <h2 className="text-2xl font-bold">Premium Active</h2>
              <p className="text-primary-foreground/80 max-w-sm mx-auto">
                You have full access to all Advanced Vitality features.
              </p>
            </CardContent>
          </Card>
        ) : (
          <>
            <div className="text-center space-y-4">
              <h1 className="text-3xl font-bold tracking-tight text-foreground">Upgrade Your Health</h1>
              <p className="text-muted-foreground">Get full access to AI generation and analysis.</p>
            </div>

            <div className="space-y-4">
              {productsLoading ? (
                <div className="flex justify-center py-12"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>
              ) : productsData?.data?.map((product) => (
                <Card key={product.id} className={`border-2 ${product.name.toLowerCase().includes('premium') ? 'border-primary shadow-md' : 'border-border'}`}>
                  <CardHeader>
                    <CardTitle>{product.name}</CardTitle>
                    {product.description && <CardDescription>{product.description}</CardDescription>}
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <ul className="space-y-2">
                      <li className="flex items-center text-sm"><CheckCircle2 className="w-4 h-4 mr-2 text-primary" /> Unlimited AI Workouts</li>
                      <li className="flex items-center text-sm"><CheckCircle2 className="w-4 h-4 mr-2 text-primary" /> Custom Macro Meal Plans</li>
                      <li className="flex items-center text-sm"><CheckCircle2 className="w-4 h-4 mr-2 text-primary" /> Bloodwork Analysis</li>
                      <li className="flex items-center text-sm"><CheckCircle2 className="w-4 h-4 mr-2 text-primary" /> Community Access</li>
                    </ul>
                  </CardContent>
                  <CardFooter className="flex flex-col gap-4 items-stretch">
                    <div className="space-y-2">
                      <Label>Account Email</Label>
                      <Input 
                        placeholder="you@example.com" 
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                      />
                    </div>
                    {product.prices.map((price) => (
                      <Button 
                        key={price.id} 
                        className="w-full" 
                        onClick={() => handleSubscribe(price.id)}
                        disabled={createCheckout.isPending}
                      >
                        {createCheckout.isPending ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
                        Subscribe for ${(price.unit_amount / 100).toFixed(2)} / mo
                      </Button>
                    ))}
                  </CardFooter>
                </Card>
              ))}
            </div>

            <div className="relative flex items-center py-4">
              <div className="flex-grow border-t border-border"></div>
              <span className="flex-shrink-0 mx-4 text-muted-foreground text-sm">OR</span>
              <div className="flex-grow border-t border-border"></div>
            </div>

            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Have an Access Code?</CardTitle>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleRedeemCode} className="flex gap-2">
                  <Input 
                    placeholder="Enter code" 
                    value={code} 
                    onChange={(e) => setCode(e.target.value)} 
                  />
                  <Button type="submit" variant="secondary">Redeem</Button>
                </form>
              </CardContent>
            </Card>
          </>
        )}
      </div>
    </AppLayout>
  );
}