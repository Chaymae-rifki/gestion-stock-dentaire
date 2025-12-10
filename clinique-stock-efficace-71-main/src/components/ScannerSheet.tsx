
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Scan, Plus, Minus, Camera, Keyboard } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { CameraScanner } from "./CameraScanner";

interface ScannerSheetProps {
  isOpen: boolean;
  onClose: () => void;
}

export const ScannerSheet = ({ isOpen, onClose }: ScannerSheetProps) => {
  const [barcode, setBarcode] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [action, setAction] = useState<"add" | "consume">("consume");
  const [isCameraActive, setIsCameraActive] = useState(false);
  const { toast } = useToast();

  const handleScan = () => {
    if (!barcode.trim()) {
      toast({
        title: "Erreur",
        description: "Veuillez saisir ou scanner un code-barres",
        variant: "destructive",
      });
      return;
    }

    // Simuler le traitement du scan
    const actionText = action === "add" ? "ajouté au" : "consommé du";
    toast({
      title: "Scan réussi",
      description: `${quantity} unité(s) ${actionText} stock pour le code ${barcode}`,
    });

    // Réinitialiser le formulaire
    setBarcode("");
    setQuantity(1);
    setIsCameraActive(false);
    onClose();
  };

  const handleCameraScan = (scannedCode: string) => {
    setBarcode(scannedCode);
    toast({
      title: "Code-barres détecté",
      description: `Code scanné: ${scannedCode}`,
    });
  };

  const handleClose = () => {
    setIsCameraActive(false);
    onClose();
  };

  return (
    <Sheet open={isOpen} onOpenChange={handleClose}>
      <SheetContent className="sm:max-w-md">
        <SheetHeader>
          <SheetTitle className="flex items-center gap-2">
            <Scan className="w-5 h-5" />
            Scanner Code-Barres
          </SheetTitle>
          <SheetDescription>
            Scannez avec la caméra ou saisissez un code-barres pour gérer le stock
          </SheetDescription>
        </SheetHeader>

        <div className="space-y-6 py-6">
          {/* Action Selection */}
          <div className="space-y-3">
            <Label>Action</Label>
            <div className="flex gap-2">
              <Button
                variant={action === "consume" ? "default" : "outline"}
                onClick={() => setAction("consume")}
                className="flex-1"
              >
                <Minus className="w-4 h-4 mr-2" />
                Consommer
              </Button>
              <Button
                variant={action === "add" ? "default" : "outline"}
                onClick={() => setAction("add")}
                className="flex-1"
              >
                <Plus className="w-4 h-4 mr-2" />
                Ajouter
              </Button>
            </div>
          </div>

          {/* Scanner Tabs */}
          <Tabs defaultValue="camera" className="w-full">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="camera" className="flex items-center gap-2">
                <Camera className="w-4 h-4" />
                Caméra
              </TabsTrigger>
              <TabsTrigger value="manual" className="flex items-center gap-2">
                <Keyboard className="w-4 h-4" />
                Manuel
              </TabsTrigger>
            </TabsList>
            
            <TabsContent value="camera" className="space-y-4">
              <CameraScanner
                onScan={handleCameraScan}
                isActive={isCameraActive}
                onToggle={() => setIsCameraActive(!isCameraActive)}
              />
            </TabsContent>
            
            <TabsContent value="manual" className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="barcode">Code-Barres</Label>
                <Input
                  id="barcode"
                  placeholder="Tapez le code-barres..."
                  value={barcode}
                  onChange={(e) => setBarcode(e.target.value)}
                  autoFocus
                />
              </div>
            </TabsContent>
          </Tabs>

          {/* Barcode Display */}
          {barcode && (
            <div className="p-3 bg-green-50 rounded-lg">
              <Label className="text-sm font-medium text-green-800">Code-barres détecté:</Label>
              <p className="text-lg font-mono text-green-700">{barcode}</p>
            </div>
          )}

          {/* Quantity Input */}
          <div className="space-y-2">
            <Label htmlFor="quantity">Quantité</Label>
            <Input
              id="quantity"
              type="number"
              min="1"
              value={quantity}
              onChange={(e) => setQuantity(parseInt(e.target.value) || 1)}
            />
          </div>
        </div>

        <SheetFooter>
          <Button variant="outline" onClick={handleClose}>
            Annuler
          </Button>
          <Button onClick={handleScan} disabled={!barcode.trim()}>
            <Scan className="w-4 h-4 mr-2" />
            Valider
          </Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
};
