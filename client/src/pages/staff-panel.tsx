import { useApiKeys, useCreateApiKey } from "@/hooks/use-api-keys";
import { useUser } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Redirect } from "wouter";
import { useState } from "react";
import { Key, Copy, Plus, Lock } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function StaffPanel() {
  const { data: user, isLoading: userLoading } = useUser();
  const { data: apiKeys, isLoading: keysLoading } = useApiKeys();
  const createKey = useCreateApiKey();
  const { toast } = useToast();
  const [isOpen, setIsOpen] = useState(false);
  const [description, setDescription] = useState("");
  const [customKey, setCustomKey] = useState("");

  if (!userLoading && user?.role !== "admin") {
    return <Redirect to="/" />;
  }

  const handleCreate = () => {
    // Generate a random key if not provided
    const keyToSubmit = customKey || `rk_${Math.random().toString(36).substr(2, 9)}_${Date.now()}`;
    
    createKey.mutate({
      description,
      key: keyToSubmit,
      isActive: true,
    }, {
      onSuccess: () => {
        setIsOpen(false);
        setDescription("");
        setCustomKey("");
      }
    });
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    toast({ title: "Copied", description: "API key copied to clipboard" });
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-display font-bold">Staff Administration</h1>
        <p className="text-muted-foreground">Manage system access and API keys for the game server.</p>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        <Card className="md:col-span-2 bg-card/40 border-white/5">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>Game Server API Keys</CardTitle>
              <CardDescription>Keys used by Roblox scripts to access this API</CardDescription>
            </div>
            <Dialog open={isOpen} onOpenChange={setIsOpen}>
              <DialogTrigger asChild>
                <Button>
                  <Plus className="w-4 h-4 mr-2" />
                  Generate Key
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Create API Key</DialogTitle>
                </DialogHeader>
                <div className="space-y-4 py-4">
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Description</label>
                    <Input 
                      placeholder="e.g. Main Game Server" 
                      value={description} 
                      onChange={(e) => setDescription(e.target.value)} 
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Custom Key (Optional)</label>
                    <Input 
                      placeholder="Leave empty to autogenerate" 
                      value={customKey} 
                      onChange={(e) => setCustomKey(e.target.value)} 
                    />
                  </div>
                </div>
                <DialogFooter>
                  <Button onClick={handleCreate} disabled={!description || createKey.isPending}>
                    {createKey.isPending ? "Creating..." : "Create Key"}
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </CardHeader>
          <CardContent>
            {keysLoading ? (
              <p className="text-muted-foreground py-4">Loading keys...</p>
            ) : apiKeys?.length === 0 ? (
              <p className="text-muted-foreground py-4 text-center">No API keys generated.</p>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow className="border-white/5 hover:bg-transparent">
                    <TableHead>Description</TableHead>
                    <TableHead>Key</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Action</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {apiKeys?.map((key) => (
                    <TableRow key={key.id} className="border-white/5 hover:bg-white/5">
                      <TableCell className="font-medium">{key.description}</TableCell>
                      <TableCell className="font-mono text-xs text-muted-foreground">
                        {key.key.substring(0, 8)}...
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline" className={key.isActive ? "text-emerald-500 border-emerald-500/20 bg-emerald-500/10" : "text-red-500"}>
                          {key.isActive ? "Active" : "Revoked"}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <Button 
                          variant="ghost" 
                          size="sm"
                          onClick={() => copyToClipboard(key.key)}
                        >
                          <Copy className="w-4 h-4" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-primary/10 to-blue-600/5 border-primary/20">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Lock className="w-5 h-5 text-primary" />
              Security Note
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-sm text-muted-foreground leading-relaxed">
              API keys grant full access to the ranking system. Never share these keys with anyone outside the development team.
            </p>
            <div className="p-3 bg-background/50 rounded-lg border border-primary/10">
              <p className="text-xs font-mono text-primary">
                Header: x-api-key<br/>
                Value: [Your Key]
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
