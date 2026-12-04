
import { useState } from "react";
import { useAddress, useConnect, useDisconnect, useConnectionStatus, metamaskWallet } from "@thirdweb-dev/react";
import { Button } from "@/design-system/reaper-tech-v2-magnum-design-system-5b0fcc/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/design-system/reaper-tech-v2-magnum-design-system-5b0fcc/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/design-system/reaper-tech-v2-magnum-design-system-5b0fcc/components/ui/dialog";
import ThiingsIcon from "./ThiingsIcon";
import { toast } from "sonner";
import { useUnifiedAuth } from "@/design-system/reaper-tech-v2-magnum-design-system-5b0fcc/hooks/useUnifiedAuth";

const Web3WalletConnect = () => {
  const address = useAddress();
  const connectionStatus = useConnectionStatus();
  const disconnect = useDisconnect();
  const connect = useConnect();
  const { user, profile, linkWalletToProfile } = useUnifiedAuth();

  const handleDisconnect = async () => {
    try {
      await disconnect();
      toast.success("Wallet disconnected successfully");
    } catch (error) {
      toast.error("Failed to disconnect wallet");
      console.error("Disconnect error:", error);
    }
  };

  const handleWalletConnect = async () => {
    if (address && user && !profile?.wallet_address) {
      try {
        await linkWalletToProfile(address);
        toast.success("Wallet linked to your account!");
      } catch (error) {
        toast.error("Failed to link wallet to account");
        console.error("Link wallet error:", error);
      }
    }
  };

  // Show connected state for both wallet-only and email+wallet users
  if (address && connectionStatus === "connected") {
    const isLinkedToEmailAccount = user && profile?.wallet_address === address;
    
    return (
      <Card className="glass border-border">
        <CardHeader>
          <CardTitle className="text-primary font-mono flex items-center">
            <ThiingsIcon name="wallet3D" size={24} className="mr-2" />
            Wallet Connected
          </CardTitle>
          <CardDescription className="text-foreground/80">
            {address.slice(0, 6)}...{address.slice(-4)}
            {isLinkedToEmailAccount && (
              <span className="block text-green-400 text-xs mt-1">
                Linked to your account
              </span>
            )}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-green-400 flex items-center">
              <ThiingsIcon name="shield3D" size={16} className="mr-2" />
              Connected
            </span>
            <div className="flex gap-2">
              {user && !isLinkedToEmailAccount && (
                <Button
                  onClick={handleWalletConnect}
                  variant="outline"
                  size="sm"
                  className="border-primary text-primary hover:bg-primary/10"
                >
                  Link to Account
                </Button>
              )}
              <Button
                onClick={handleDisconnect}
                variant="outline"
                size="sm"
                className="border-red-500 text-red-500 hover:bg-red-500/10"
              >
                Disconnect
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="flex items-center">
      {/* Own button: thirdweb's ConnectWallet widget crashes against react-query v5 */}
      <Button
        onClick={async () => {
          try {
            await connect(metamaskWallet());
          } catch (error) {
            toast.error("Couldn't connect your wallet. Is MetaMask installed?");
            console.error("Connect error:", error);
          }
        }}
        disabled={connectionStatus === "connecting"}
        className="font-mono"
      >
        {connectionStatus === "connecting" ? "Connecting..." : "Connect Wallet"}
      </Button>
    </div>
  );
};

export default Web3WalletConnect;
