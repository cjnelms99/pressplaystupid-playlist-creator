import { ThemeToggle } from "./ThemeToggle";

import { useState, useEffect } from "react";
import { Button } from "@/design-system/reaper-tech-v2-magnum-design-system-5b0fcc/components/ui/button";
import { Badge } from "@/design-system/reaper-tech-v2-magnum-design-system-5b0fcc/components/ui/badge";
import { useUnifiedAuth } from "@/design-system/reaper-tech-v2-magnum-design-system-5b0fcc/hooks/useUnifiedAuth";
import { useEscrow } from "@/design-system/reaper-tech-v2-magnum-design-system-5b0fcc/hooks/useEscrow";
import { Link, useNavigate } from "react-router-dom";
import ThiingsIcon from "./ThiingsIcon";
import Web3WalletConnect from "./Web3WalletConnect";
import SafeBoundary from "./SafeBoundary";
import { User, LogOut, Bell, ChevronDown } from "lucide-react";
import { EscrowStatus } from "@/design-system/reaper-tech-v2-magnum-design-system-5b0fcc/types/escrow";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/design-system/reaper-tech-v2-magnum-design-system-5b0fcc/components/ui/popover";

export const productLinks = [
  { to: "/splend-it", label: "Splend-it", icon: "card3D" },
  { to: "/shop", label: "Shop", icon: "box3D" },
  { to: "/shortcuts", label: "Shortcuts", icon: "gear3D" },
  { to: "/domains", label: ".reapertech Domains", icon: "crown3D" },
  { to: "/ledger-fields", label: "Ledger Fields", icon: "market3D" },
];

interface HeaderProps {
  title?: string;
}

const Header = ({ title }: HeaderProps) => {
  const { user, profile, signOut } = useUnifiedAuth();
  const { transactions, loadUserTransactions } = useEscrow();
  const navigate = useNavigate();
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const userId = user?.id || profile?.id;

  useEffect(() => {
    if (userId) {
      loadUserTransactions(userId);
    }
  }, [userId, loadUserTransactions]);

  // Calculate active transactions count
  const activeTransactions = transactions.filter(tx => 
    [EscrowStatus.INITIATED, EscrowStatus.FUNDED, EscrowStatus.IN_PROGRESS].includes(tx.status)
  );

  // Calculate pending actions
  const pendingActions = transactions.filter(tx => {
    const isBuyer = tx.buyerId === userId;
    return isBuyer && [EscrowStatus.FUNDED, EscrowStatus.IN_PROGRESS].includes(tx.status);
  });

  const disputedTransactions = transactions.filter(tx => tx.status === EscrowStatus.DISPUTED);

  const handleSignOut = async () => {
    await signOut();
    navigate('/');
  };

  return (
    <header className="glass-strong sticky top-0 z-40 border-x-0 border-t-0 px-6 py-3">
      <div className="max-w-6xl mx-auto flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <Link to="/" className="flex items-center space-x-2 hover:opacity-80">
            <ThiingsIcon name="skull3D" size={34} className="drop-shadow-[0_0_10px_hsl(var(--primary)/0.6)]" />
            <span className="font-display text-xl font-bold tracking-widest">
              <span className="text-primary">REAPER</span> <span className="text-accent">TECH</span>
            </span>
          </Link>
        </div>

        <nav className="hidden md:flex items-center space-x-6">
          <Popover>
            <PopoverTrigger className="text-foreground/80 hover:text-primary font-mono flex items-center">
              Products <ChevronDown className="h-4 w-4 ml-1" />
            </PopoverTrigger>
            <PopoverContent className="glass-strong w-64 p-2">
              {productLinks.map((p) => (
                <Link key={p.to} to={p.to} className="flex items-center gap-2 rounded-md px-3 py-2 font-mono text-sm text-foreground/80 hover:bg-primary/10 hover:text-primary">
                  <ThiingsIcon name={p.icon} size={18} />
                  {p.label}
                </Link>
              ))}
            </PopoverContent>
          </Popover>
          {(user || profile) && (
            <>
              <Link to="/bookmarks" className="text-foreground/80 hover:text-primary font-mono flex items-center">
                <ThiingsIcon name="star3D" size={16} className="mr-1" />
                Bookmarks
              </Link>
              <Link to="/escrow" className="text-foreground/80 hover:text-primary font-mono flex items-center relative">
                <ThiingsIcon name="shield3D" size={16} className="mr-1" />
                My Escrows
                {activeTransactions.length > 0 && (
                  <Badge className="ml-2 bg-primary text-primary-foreground hover:bg-primary/90">
                    {activeTransactions.length}
                  </Badge>
                )}
              </Link>
              
              {/* Notifications */}
              {(pendingActions.length > 0 || disputedTransactions.length > 0) && (
                <Popover>
                  <PopoverTrigger asChild>
                    <Button variant="ghost" size="sm" className="relative">
                      <Bell className="h-5 w-5 text-yellow-400" />
                      <span className="absolute -top-1 -right-1 h-4 w-4 bg-red-500 rounded-full text-xs flex items-center justify-center">
                        {pendingActions.length + disputedTransactions.length}
                      </span>
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-80 glass border-border">
                    <div className="space-y-3">
                      <h4 className="font-semibold text-primary">Pending Actions</h4>
                      {pendingActions.length > 0 && (
                        <div className="space-y-2">
                          <p className="text-sm text-foreground/80">
                            {pendingActions.length} transaction{pendingActions.length !== 1 ? 's' : ''} awaiting fund release
                          </p>
                          <Button
                            onClick={() => navigate('/escrow')}
                            size="sm"
                            className="w-full bg-green-600 hover:bg-green-700"
                          >
                            Review Transactions
                          </Button>
                        </div>
                      )}
                      {disputedTransactions.length > 0 && (
                        <div className="space-y-2 pt-2 border-t border-border">
                          <p className="text-sm text-yellow-300">
                            {disputedTransactions.length} dispute{disputedTransactions.length !== 1 ? 's' : ''} pending resolution
                          </p>
                          <Button
                            onClick={() => navigate('/escrow')}
                            size="sm"
                            variant="outline"
                            className="w-full border-yellow-500 text-yellow-400 hover:bg-yellow-500/10"
                          >
                            View Disputes
                          </Button>
                        </div>
                      )}
                    </div>
                  </PopoverContent>
                </Popover>
              )}
            </>
          )}
          <Link to="/cart" className="text-foreground/80 hover:text-primary font-mono flex items-center">
            <ThiingsIcon name="box3D" size={16} className="mr-1" />
            Cart
          </Link>
          
          <ThemeToggle />
          <SafeBoundary><Web3WalletConnect /></SafeBoundary>
          
          {(user || profile) ? (
            <div className="flex items-center space-x-3">
              <Link 
                to="/profile" 
                className="text-muted-foreground hover:text-primary text-sm flex items-center transition-colors"
              >
                <ThiingsIcon name="crown3D" size={16} className="mr-1" />
                {profile?.username || user?.email?.split('@')[0] || 'User'}
              </Link>
              <Button
                onClick={handleSignOut}
                variant="ghost"
                size="sm"
                className="text-muted-foreground hover:text-red-400"
              >
                <LogOut className="h-4 w-4" />
              </Button>
            </div>
          ) : (
            <Button
              asChild
              className="font-semibold shadow-glow"
            >
              <Link to="/auth">
                <User className="h-4 w-4 mr-2" />
                Sign In
              </Link>
            </Button>
          )}
        </nav>

        {/* Mobile menu button */}
        <button
          className="md:hidden text-foreground/80 hover:text-primary"
          onClick={() => setIsMenuOpen(!isMenuOpen)}
        >
          <ThiingsIcon name="gear3D" size={24} />
        </button>
      </div>

      {/* Mobile menu */}
      {isMenuOpen && (
        <div className="md:hidden mt-4 space-y-2 border-t border-border pt-4">
          {productLinks.map((p) => (
            <Link key={p.to} to={p.to} className="block text-foreground/80 hover:text-primary font-mono py-2 flex items-center">
              <ThiingsIcon name={p.icon} size={16} className="mr-2" />
              {p.label}
            </Link>
          ))}
          {(user || profile) && (
            <>
              <Link to="/bookmarks" className="block text-foreground/80 hover:text-primary font-mono py-2 flex items-center">
                <ThiingsIcon name="star3D" size={16} className="mr-2" />
                Bookmarks
              </Link>
              <Link to="/escrow" className="block text-foreground/80 hover:text-primary font-mono py-2 flex items-center justify-between">
                <span className="flex items-center">
                  <ThiingsIcon name="shield3D" size={16} className="mr-2" />
                  My Escrows
                </span>
                {activeTransactions.length > 0 && (
                  <Badge className="bg-primary text-primary-foreground">
                    {activeTransactions.length}
                  </Badge>
                )}
              </Link>
              {(pendingActions.length > 0 || disputedTransactions.length > 0) && (
                <div className="py-2 px-4 bg-yellow-500/10 border border-yellow-500/30 rounded">
                  <p className="text-yellow-300 text-sm flex items-center">
                    <Bell className="h-4 w-4 mr-2" />
                    {pendingActions.length + disputedTransactions.length} pending action{pendingActions.length + disputedTransactions.length !== 1 ? 's' : ''}
                  </p>
                </div>
              )}
            </>
          )}
          <Link to="/cart" className="block text-foreground/80 hover:text-primary font-mono py-2 flex items-center">
            <ThiingsIcon name="box3D" size={16} className="mr-2" />
            Cart
          </Link>
          
          <div className="py-2">
            <SafeBoundary><Web3WalletConnect /></SafeBoundary>
          </div>
          
          {(user || profile) ? (
            <div className="pt-2 border-t border-border">
              <Link 
                to="/profile"
                className="text-muted-foreground hover:text-primary text-sm mb-2 flex items-center transition-colors"
              >
                <ThiingsIcon name="crown3D" size={16} className="mr-2" />
                {profile?.username || user?.email?.split('@')[0] || 'User'}
              </Link>
              <Button
                onClick={handleSignOut}
                variant="ghost"
                size="sm"
                className="text-muted-foreground hover:text-red-400 mt-2"
              >
                Sign Out
              </Button>
            </div>
          ) : (
            <Button
              asChild
              className="font-semibold shadow-glow w-full"
            >
              <Link to="/auth">Sign In</Link>
            </Button>
          )}
        </div>
      )}
    </header>
  );
};

export default Header;
