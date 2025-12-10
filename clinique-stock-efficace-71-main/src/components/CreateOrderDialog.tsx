
import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { useForm } from "react-hook-form";
import { useToast } from "@/hooks/use-toast";
import { useInventory } from "@/contexts/InventoryContext";
import { Badge } from "@/components/ui/badge";
import { Plus, X } from "lucide-react";

interface CreateOrderDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onCreateOrder: (orderData: OrderData) => void;
}

interface OrderData {
  supplier: string;
  items: Array<{
    itemId: string;
    itemName: string;
    quantity: number;
  }>;
}

interface FormData {
  supplier: string;
}

export const CreateOrderDialog = ({ isOpen, onClose, onCreateOrder }: CreateOrderDialogProps) => {
  const { toast } = useToast();
  const { inventoryItems, suppliers } = useInventory();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [selectedItems, setSelectedItems] = useState<Array<{
    itemId: string;
    itemName: string;
    quantity: number;
  }>>([]);

  const form = useForm<FormData>({
    defaultValues: {
      supplier: "",
    },
  });

  const selectedSupplier = form.watch("supplier");

  const availableItems = inventoryItems.filter(item => 
    item.supplier === selectedSupplier
  );

  const addItem = (itemId: string) => {
    const item = inventoryItems.find(inv => inv.id === itemId);
    if (item && !selectedItems.find(selected => selected.itemId === itemId)) {
      setSelectedItems(prev => [...prev, {
        itemId: item.id,
        itemName: item.name,
        quantity: 1
      }]);
    }
  };

  const removeItem = (itemId: string) => {
    setSelectedItems(prev => prev.filter(item => item.itemId !== itemId));
  };

  const updateQuantity = (itemId: string, quantity: number) => {
    if (quantity <= 0) {
      removeItem(itemId);
      return;
    }
    setSelectedItems(prev => 
      prev.map(item => 
        item.itemId === itemId ? { ...item, quantity } : item
      )
    );
  };

  const handleSubmit = async (data: FormData) => {
    if (selectedItems.length === 0) {
      toast({
        title: "Erreur",
        description: "Veuillez sélectionner au moins un article.",
        variant: "destructive",
      });
      return;
    }

    setIsSubmitting(true);
    
    try {
      const orderData: OrderData = {
        supplier: data.supplier,
        items: selectedItems,
      };

      onCreateOrder(orderData);
      
      toast({
        title: "Commande créée",
        description: `Nouvelle commande pour ${data.supplier} créée avec succès.`,
      });

      form.reset();
      setSelectedItems([]);
      onClose();
    } catch (error) {
      toast({
        title: "Erreur",
        description: "Une erreur s'est produite lors de la création de la commande.",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleClose = () => {
    form.reset();
    setSelectedItems([]);
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-[600px] max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Créer une nouvelle commande</DialogTitle>
          <DialogDescription>
            Sélectionnez un fournisseur et les articles à commander.
          </DialogDescription>
        </DialogHeader>
        
        <Form {...form}>
          <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-6">
            <FormField
              control={form.control}
              name="supplier"
              rules={{ required: "Le fournisseur est requis" }}
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Fournisseur</FormLabel>
                  <Select onValueChange={field.onChange} value={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Sélectionnez un fournisseur" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {suppliers.map((supplier) => (
                        <SelectItem key={supplier.name} value={supplier.name}>
                          {supplier.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            {selectedSupplier && (
              <div className="space-y-4">
                <div>
                  <FormLabel>Articles disponibles</FormLabel>
                  <div className="mt-2 space-y-2">
                    {availableItems.length === 0 ? (
                      <p className="text-sm text-gray-500">Aucun article disponible pour ce fournisseur.</p>
                    ) : (
                      availableItems.map((item) => (
                        <div key={item.id} className="flex items-center justify-between p-2 border rounded-lg">
                          <div>
                            <span className="font-medium">{item.name}</span>
                            <span className="ml-2 text-sm text-gray-500">
                              (Stock: {item.currentStock})
                            </span>
                          </div>
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => addItem(item.id)}
                            disabled={selectedItems.some(selected => selected.itemId === item.id)}
                          >
                            <Plus className="w-4 h-4" />
                          </Button>
                        </div>
                      ))
                    )}
                  </div>
                </div>

                {selectedItems.length > 0 && (
                  <div>
                    <FormLabel>Articles sélectionnés</FormLabel>
                    <div className="mt-2 space-y-2">
                      {selectedItems.map((item) => (
                        <div key={item.itemId} className="flex items-center gap-2 p-2 bg-gray-50 rounded-lg">
                          <Badge variant="secondary">{item.itemName}</Badge>
                          <Input
                            type="number"
                            min="1"
                            value={item.quantity}
                            onChange={(e) => updateQuantity(item.itemId, parseInt(e.target.value) || 0)}
                            className="w-20"
                          />
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={() => removeItem(item.itemId)}
                          >
                            <X className="w-4 h-4" />
                          </Button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            <DialogFooter>
              <Button type="button" variant="outline" onClick={handleClose}>
                Annuler
              </Button>
              <Button type="submit" disabled={isSubmitting || selectedItems.length === 0}>
                {isSubmitting ? "Création en cours..." : "Créer la commande"}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
};
