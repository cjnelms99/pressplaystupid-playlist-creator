
import { Button } from "@/design-system/reaper-tech-v2-magnum-design-system-5b0fcc/components/ui/button";

const EmptyCart = () => {
  return (
    <div className="text-center py-16">
      <p className="text-2xl text-muted-foreground mb-8">Your cart is empty</p>
      <Button 
        onClick={() => window.location.href = '/shop'} 
        className="bg-primary hover:bg-primary/90 text-primary-foreground font-mono"
      >
        Continue Shopping
      </Button>
    </div>
  );
};

export default EmptyCart;
