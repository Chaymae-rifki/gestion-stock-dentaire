
import { useState, useEffect } from "react";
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

interface AddItemDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onAdd: (item: any) => void;
  editingItem?: any;
}

interface FormData {
  name: string;
  currentStock: number;
  alertThreshold: number;
  expiryDate: string;
  supplier: string;
  barcode: string;
}

export const AddItemDialog = ({ isOpen, onClose, onAdd, editingItem }: AddItemDialogProps) => {
  const { toast } = useToast();
  const { suppliers } = useInventory();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const form = useForm<FormData>({
    defaultValues: {
      name: "",
      currentStock: 0,
      alertThreshold: 0,
      expiryDate: "",
      supplier: "",
      barcode: "",
    },
  });

  // Update form when editingItem changes
  useEffect(() => {
    if (editingItem) {
      form.reset({
        name: editingItem.name,
        currentStock: editingItem.currentStock,
        alertThreshold: editingItem.alertThreshold,
        expiryDate: editingItem.expiryDate,
        supplier: editingItem.supplier,
        barcode: editingItem.barcode,
      });
    } else {
      form.reset({
        name: "",
        currentStock: 0,
        alertThreshold: 0,
        expiryDate: "",
        supplier: "",
        barcode: "",
      });
    }
  }, [editingItem, form]);

  // Get suppliers from context
  const getAvailableSuppliers = () => {
    return suppliers.map(supplier => supplier.name).sort();
  };

  const availableSuppliers = getAvailableSuppliers();

  const handleSubmit = async (data: FormData) => {
    setIsSubmitting(true);
    
    try {
      const itemData = {
        id: editingItem ? editingItem.id : Date.now().toString(),
        name: data.name,
        currentStock: Number(data.currentStock),
        alertThreshold: Number(data.alertThreshold),
        expiryDate: data.expiryDate,
        supplier: data.supplier,
        barcode: data.barcode,
      };

      onAdd(itemData);
      
      toast({
        title: editingItem ? "Article modifié" : "Article ajouté",
        description: `${data.name} a été ${editingItem ? "mis à jour" : "ajouté à l'inventaire"}.`,
      });

      form.reset();
      onClose();
    } catch (error) {
      toast({
        title: "Erreur",
        description: `Une erreur s'est produite lors de ${editingItem ? "la modification" : "l'ajout"} de l'article.`,
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleClose = () => {
    form.reset();
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>{editingItem ? "Modifier l'article" : "Ajouter un nouvel article"}</DialogTitle>
          <DialogDescription>
            {editingItem 
              ? "Modifiez les informations de l'article." 
              : "Remplissez les informations de l'article à ajouter à l'inventaire."
            }
          </DialogDescription>
        </DialogHeader>
        
        <Form {...form}>
          <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="name"
              rules={{ required: "Le nom est requis" }}
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Nom de l'article</FormLabel>
                  <FormControl>
                    <Input placeholder="Ex: Composite A2" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="currentStock"
                rules={{ 
                  required: "Le stock actuel est requis",
                  min: { value: 0, message: "Le stock doit être positif" }
                }}
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Stock actuel</FormLabel>
                    <FormControl>
                      <Input 
                        type="number" 
                        placeholder="0" 
                        {...field} 
                        onChange={(e) => field.onChange(Number(e.target.value))}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="alertThreshold"
                rules={{ 
                  required: "Le seuil d'alerte est requis",
                  min: { value: 0, message: "Le seuil doit être positif" }
                }}
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Seuil d'alerte</FormLabel>
                    <FormControl>
                      <Input 
                        type="number" 
                        placeholder="0" 
                        {...field} 
                        onChange={(e) => field.onChange(Number(e.target.value))}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <FormField
              control={form.control}
              name="expiryDate"
              rules={{ required: "La date d'expiration est requise" }}
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Date d'expiration</FormLabel>
                  <FormControl>
                    <Input type="date" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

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
                      {availableSuppliers.map((supplier) => (
                        <SelectItem key={supplier} value={supplier}>
                          {supplier}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="barcode"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Code-barres (optionnel)</FormLabel>
                  <FormControl>
                    <Input placeholder="Ex: 123456789" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <DialogFooter>
              <Button type="button" variant="outline" onClick={handleClose}>
                Annuler
              </Button>
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting 
                  ? (editingItem ? "Modification en cours..." : "Ajout en cours...") 
                  : (editingItem ? "Modifier l'article" : "Ajouter l'article")
                }
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
};
