
import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/design-system/reaper-tech-v2-magnum-design-system-5b0fcc/components/ui/card";
import { Input } from "@/design-system/reaper-tech-v2-magnum-design-system-5b0fcc/components/ui/input";
import { Button } from "@/design-system/reaper-tech-v2-magnum-design-system-5b0fcc/components/ui/button";
import { Label } from "@/design-system/reaper-tech-v2-magnum-design-system-5b0fcc/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/design-system/reaper-tech-v2-magnum-design-system-5b0fcc/components/ui/select";

interface ShippingCalculatorProps {
  subtotal: number;
  cart: Array<{
    id: string;
    name: string;
    price: number;
    qty: number;
  }>;
  onShippingChange: (shipping: number, tax: number) => void;
}

// State tax rates (simplified - real implementation would use API)
const STATE_TAX_RATES = {
  'AL': 0.04, 'AK': 0.00, 'AZ': 0.056, 'AR': 0.065, 'CA': 0.0725,
  'CO': 0.029, 'CT': 0.0635, 'DE': 0.00, 'FL': 0.06, 'GA': 0.04,
  'HI': 0.04, 'ID': 0.06, 'IL': 0.0625, 'IN': 0.07, 'IA': 0.06,
  'KS': 0.065, 'KY': 0.06, 'LA': 0.0445, 'ME': 0.055, 'MD': 0.06,
  'MA': 0.0625, 'MI': 0.06, 'MN': 0.06875, 'MS': 0.07, 'MO': 0.0423,
  'MT': 0.00, 'NE': 0.055, 'NV': 0.0685, 'NH': 0.00, 'NJ': 0.06625,
  'NM': 0.05125, 'NY': 0.08, 'NC': 0.0475, 'ND': 0.05, 'OH': 0.0575,
  'OK': 0.045, 'OR': 0.00, 'PA': 0.06, 'RI': 0.07, 'SC': 0.06,
  'SD': 0.045, 'TN': 0.07, 'TX': 0.0625, 'UT': 0.0485, 'VT': 0.06,
  'VA': 0.053, 'WA': 0.065, 'WV': 0.06, 'WI': 0.05, 'WY': 0.04
};

const SHIPPING_RATES = {
  'USPS_Ground': { base: 4.95, perLb: 0.85, name: 'USPS Ground' },
  'USPS_Priority': { base: 8.95, perLb: 1.25, name: 'USPS Priority' },
  'UPS_Ground': { base: 7.95, perLb: 1.15, name: 'UPS Ground' },
  'UPS_3Day': { base: 12.95, perLb: 2.25, name: 'UPS 3-Day' },
  'FedEx_Ground': { base: 8.45, perLb: 1.35, name: 'FedEx Ground' },
  'FedEx_Express': { base: 15.95, perLb: 2.85, name: 'FedEx Express' },
  'Amazon_Standard': { base: 4.50, perLb: 0.99, name: 'Amazon Standard' }
};

// Product weight mapping
const PRODUCT_WEIGHTS = {
  '20w-dual-adapter': 0.25,
  '65w-laptop-charger': 0.45,
  '100w-hub-charger': 0.55,
  // Cable weights by length (default to 6ft if not specified)
  'usb-c-to-usb-c': 0.18,
  'usb-c-to-usb-a': 0.18,
  'usb-c-to-lightning': 0.18
};

const ShippingCalculator = ({ subtotal, cart, onShippingChange }: ShippingCalculatorProps) => {
  const [zipCode, setZipCode] = useState("");
  const [state, setState] = useState("");
  const [shippingMethod, setShippingMethod] = useState("");
  const [shippingCost, setShippingCost] = useState(0);
  const [taxAmount, setTaxAmount] = useState(0);

  // Calculate total weight from cart items
  const calculateTotalWeight = () => {
    return cart.reduce((totalWeight, item) => {
      const baseWeight = PRODUCT_WEIGHTS[item.id as keyof typeof PRODUCT_WEIGHTS] || 0.18;
      return totalWeight + (baseWeight * item.qty);
    }, 0);
  };

  const totalWeight = calculateTotalWeight();

  const calculateShipping = () => {
    if (!shippingMethod || !state) return;

    // Check for free shipping conditions
    const qualifiesForFreeShipping = totalWeight >= 35 || subtotal >= 85;
    
    let shipping = 0;
    if (!qualifiesForFreeShipping) {
      const carrier = SHIPPING_RATES[shippingMethod as keyof typeof SHIPPING_RATES];
      shipping = carrier.base + (carrier.perLb * totalWeight);
    }
    
    const taxRate = STATE_TAX_RATES[state as keyof typeof STATE_TAX_RATES] || 0;
    const tax = subtotal * taxRate;

    setShippingCost(shipping);
    setTaxAmount(tax);
    onShippingChange(shipping, tax);
  };

  // Auto-calculate when dependencies change
  useEffect(() => {
    if (state && shippingMethod) {
      calculateShipping();
    }
  }, [state, shippingMethod, totalWeight, subtotal]);

  const qualifiesForFreeShipping = totalWeight >= 35 || subtotal >= 85;

  return (
    <Card className="glass border-border mb-4">
      <CardHeader>
        <CardTitle className="text-primary font-mono">Shipping & Tax Calculator</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="bg-secondary p-3 rounded border border-border">
          <div className="flex justify-between text-sm mb-2">
            <span className="text-muted-foreground">Package Weight:</span>
            <span className="text-green-400">{totalWeight.toFixed(2)} lbs</span>
          </div>
          {qualifiesForFreeShipping && (
            <div className="text-green-400 text-sm font-mono">
              ✓ Qualifies for FREE shipping! ({totalWeight >= 35 ? 'Weight' : 'Price'} threshold met)
            </div>
          )}
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <Label htmlFor="zipCode" className="text-foreground/80">ZIP Code</Label>
            <Input
              id="zipCode"
              value={zipCode}
              onChange={(e) => setZipCode(e.target.value)}
              placeholder="Enter ZIP"
              className="bg-secondary border-border text-foreground"
            />
          </div>
          <div>
            <Label htmlFor="state" className="text-foreground/80">State</Label>
            <Select value={state} onValueChange={setState}>
              <SelectTrigger className="bg-secondary border-border text-foreground">
                <SelectValue placeholder="Select State" />
              </SelectTrigger>
              <SelectContent className="bg-secondary border-border">
                {Object.keys(STATE_TAX_RATES).map((stateCode) => (
                  <SelectItem key={stateCode} value={stateCode} className="text-foreground">
                    {stateCode}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        <div>
          <Label htmlFor="shipping" className="text-foreground/80">Shipping Method</Label>
          <Select value={shippingMethod} onValueChange={setShippingMethod}>
            <SelectTrigger className="bg-secondary border-border text-foreground">
              <SelectValue placeholder="Select Carrier" />
            </SelectTrigger>
            <SelectContent className="bg-secondary border-border">
              {Object.entries(SHIPPING_RATES).map(([key, carrier]) => (
                <SelectItem key={key} value={key} className="text-foreground">
                  {carrier.name} - ${carrier.base.toFixed(2)} + ${carrier.perLb.toFixed(2)}/lb
                  {qualifiesForFreeShipping && <span className="text-green-400 ml-2">(FREE)</span>}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {(shippingCost >= 0 || taxAmount > 0) && state && shippingMethod && (
          <div className="pt-4 border-t border-border space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Shipping:</span>
              <span className="text-green-400">
                {shippingCost === 0 ? 'FREE' : `$${shippingCost.toFixed(2)}`}
              </span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Tax ({state}):</span>
              <span className="text-green-400">${taxAmount.toFixed(2)}</span>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default ShippingCalculator;
