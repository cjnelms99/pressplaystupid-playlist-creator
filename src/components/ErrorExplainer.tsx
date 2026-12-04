import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Sparkles } from "lucide-react";

interface Props {
  /** Error text to prefill, e.g. the last failed compile message. */
  initialError?: string;
}

/** AI helper: explains fetch/CORS console errors in plain language. */
export function ErrorExplainer({ initialError = "" }: Props) {
  const [errorText, setErrorText] = useState(initialError);
  const [answer, setAnswer] = useState("");
  const [loading, setLoading] = useState(false);
  const [lastInitial, setLastInitial] = useState(initialError);

  if (initialError !== lastInitial) {
    setLastInitial(initialError);
    if (initialError) setErrorText(initialError);
  }

  const explain = async () => {
    if (!errorText.trim()) return;
    setLoading(true);
    setAnswer("");
    try {
      const res = await fetch(`${import.meta.env.VITE_SUPABASE_URL}/functions/v1/explain-error`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          apikey: import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY,
          Authorization: `Bearer ${import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY}`,
        },
        body: JSON.stringify({ errorText, context: "Compiling .ts video segments into one MP4" }),
      });
      if (!res.ok || !res.body) {
        const data = await res.json().catch(() => ({}));
        setAnswer(typeof data.error === "string" ? data.error : "Could not get an explanation. Please try again.");
        return;
      }
      const reader = res.body.getReader();
      const dec = new TextDecoder();
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        setAnswer((a) => a + dec.decode(value, { stream: true }));
      }
    } catch {
      setAnswer("Could not reach the helper. Check your connection and try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-2 border-t border-border pt-4">
      <Label htmlFor="error-explainer">Explain an error</Label>
      <p className="text-xs text-muted-foreground">
        Paste a fetch or CORS error from the browser console and get a plain-language explanation.
      </p>
      <Textarea
        id="error-explainer"
        placeholder="e.g. Access to fetch at '...' has been blocked by CORS policy"
        value={errorText}
        onChange={(e) => setErrorText(e.target.value)}
        rows={3}
      />
      <Button variant="outline" onClick={explain} disabled={!errorText.trim() || loading}>
        <Sparkles className="h-4 w-4 mr-2" />
        {loading ? "Explaining..." : "Explain error"}
      </Button>
      {answer && (
        <div className="rounded border border-border bg-muted p-3 text-sm whitespace-pre-wrap">{answer}</div>
      )}
    </div>
  );
}
