import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Loader2 } from "lucide-react";
import { useState } from "react";

interface ProfileSetupModalProps {
  open: boolean;
  onSave: (name: string) => Promise<void>;
  isPending: boolean;
}

export default function ProfileSetupModal({
  open,
  onSave,
  isPending,
}: ProfileSetupModalProps) {
  const [name, setName] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    await onSave(name.trim());
  };

  return (
    <Dialog open={open}>
      <DialogContent
        className="max-w-sm"
        style={{
          background: "oklch(0.17 0.03 240)",
          border: "1px solid oklch(0.26 0.04 240)",
        }}
        data-ocid="profile.dialog"
      >
        <DialogHeader>
          <DialogTitle className="text-foreground text-center">
            Welcome to Samsung Inventory
          </DialogTitle>
        </DialogHeader>
        <p className="text-sm text-muted-foreground text-center">
          Please enter your name to set up your profile.
        </p>
        <form onSubmit={handleSubmit} className="space-y-4 mt-2">
          <div className="space-y-1.5">
            <Label className="text-muted-foreground text-xs">Your Name</Label>
            <Input
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Enter your name"
              className="bg-input border-border text-foreground"
              autoFocus
              data-ocid="profile.input"
            />
          </div>
          <Button
            type="submit"
            disabled={isPending || !name.trim()}
            className="w-full"
            style={{ background: "oklch(0.52 0.22 263)", color: "white" }}
            data-ocid="profile.submit_button"
          >
            {isPending ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Saving...
              </>
            ) : (
              "Get Started"
            )}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
