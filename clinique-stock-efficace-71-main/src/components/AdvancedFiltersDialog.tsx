
import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { CalendarIcon } from "lucide-react";
import { format } from "date-fns";
import { cn } from "@/lib/utils";

export interface AdvancedFilters {
  stockStatus: string[];
  minStock: number | null;
  maxStock: number | null;
  supplier: string;
  expiryFromDate: Date | null;
  expiryToDate: Date | null;
  hasBarcode: boolean | null;
}

interface AdvancedFiltersDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onApplyFilters: (filters: AdvancedFilters) => void;
  suppliers: string[];
}

export const AdvancedFiltersDialog = ({ 
  isOpen, 
  onClose, 
  onApplyFilters,
  suppliers 
}: AdvancedFiltersDialogProps) => {
  const [filters, setFilters] = useState<AdvancedFilters>({
    stockStatus: [],
    minStock: null,
    maxStock: null,
    supplier: "",
    expiryFromDate: null,
    expiryToDate: null,
    hasBarcode: null,
  });

  const handleStockStatusChange = (status: string, checked: boolean) => {
    setFilters(prev => ({
      ...prev,
      stockStatus: checked 
        ? [...prev.stockStatus, status]
        : prev.stockStatus.filter(s => s !== status)
    }));
  };

  const handleApply = () => {
    onApplyFilters(filters);
    onClose();
  };

  const handleReset = () => {
    setFilters({
      stockStatus: [],
      minStock: null,
      maxStock: null,
      supplier: "",
      expiryFromDate: null,
      expiryToDate: null,
      hasBarcode: null,
    });
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Filtres avancés</DialogTitle>
          <DialogDescription>
            Utilisez ces filtres pour affiner votre recherche dans l'inventaire
          </DialogDescription>
        </DialogHeader>
        
        <div className="grid gap-6 py-4">
          {/* Stock Status */}
          <div className="space-y-3">
            <Label className="text-base font-medium">Statut du stock</Label>
            <div className="flex flex-wrap gap-4">
              {[
                { value: "ok", label: "En stock", color: "text-green-600" },
                { value: "low", label: "Stock faible", color: "text-yellow-600" },
                { value: "out", label: "Rupture", color: "text-red-600" }
              ].map((status) => (
                <div key={status.value} className="flex items-center space-x-2">
                  <Checkbox
                    id={status.value}
                    checked={filters.stockStatus.includes(status.value)}
                    onCheckedChange={(checked) => 
                      handleStockStatusChange(status.value, checked as boolean)
                    }
                  />
                  <Label 
                    htmlFor={status.value} 
                    className={`cursor-pointer ${status.color}`}
                  >
                    {status.label}
                  </Label>
                </div>
              ))}
            </div>
          </div>

          {/* Stock Range */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="minStock">Stock minimum</Label>
              <Input
                id="minStock"
                type="number"
                min="0"
                placeholder="0"
                value={filters.minStock || ""}
                onChange={(e) => setFilters(prev => ({
                  ...prev,
                  minStock: e.target.value ? parseInt(e.target.value) : null
                }))}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="maxStock">Stock maximum</Label>
              <Input
                id="maxStock"
                type="number"
                min="0"
                placeholder="1000"
                value={filters.maxStock || ""}
                onChange={(e) => setFilters(prev => ({
                  ...prev,
                  maxStock: e.target.value ? parseInt(e.target.value) : null
                }))}
              />
            </div>
          </div>

          {/* Supplier */}
          <div className="space-y-2">
            <Label>Fournisseur</Label>
            <Select 
              value={filters.supplier} 
              onValueChange={(value) => setFilters(prev => ({ ...prev, supplier: value }))}
            >
              <SelectTrigger>
                <SelectValue placeholder="Tous les fournisseurs" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tous les fournisseurs</SelectItem>
                {suppliers.map((supplier) => (
                  <SelectItem key={supplier} value={supplier}>
                    {supplier}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Expiry Date Range */}
          <div className="space-y-3">
            <Label className="text-base font-medium">Période d'expiration</Label>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Date de début</Label>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      className={cn(
                        "w-full justify-start text-left font-normal",
                        !filters.expiryFromDate && "text-muted-foreground"
                      )}
                    >
                      <CalendarIcon className="mr-2 h-4 w-4" />
                      {filters.expiryFromDate ? 
                        format(filters.expiryFromDate, "dd/MM/yyyy") : 
                        "Sélectionner"
                      }
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0" align="start">
                    <Calendar
                      mode="single"
                      selected={filters.expiryFromDate || undefined}
                      onSelect={(date) => setFilters(prev => ({ 
                        ...prev, 
                        expiryFromDate: date || null 
                      }))}
                      initialFocus
                      className="p-3 pointer-events-auto"
                    />
                  </PopoverContent>
                </Popover>
              </div>
              
              <div className="space-y-2">
                <Label>Date de fin</Label>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      className={cn(
                        "w-full justify-start text-left font-normal",
                        !filters.expiryToDate && "text-muted-foreground"
                      )}
                    >
                      <CalendarIcon className="mr-2 h-4 w-4" />
                      {filters.expiryToDate ? 
                        format(filters.expiryToDate, "dd/MM/yyyy") : 
                        "Sélectionner"
                      }
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0" align="start">
                    <Calendar
                      mode="single"
                      selected={filters.expiryToDate || undefined}
                      onSelect={(date) => setFilters(prev => ({ 
                        ...prev, 
                        expiryToDate: date || null 
                      }))}
                      disabled={(date) => 
                        filters.expiryFromDate ? date < filters.expiryFromDate : false
                      }
                      initialFocus
                      className="p-3 pointer-events-auto"
                    />
                  </PopoverContent>
                </Popover>
              </div>
            </div>
          </div>

          {/* Has Barcode */}
          <div className="space-y-3">
            <Label className="text-base font-medium">Code-barres</Label>
            <div className="flex gap-4">
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="hasBarcode"
                  checked={filters.hasBarcode === true}
                  onCheckedChange={(checked) => 
                    setFilters(prev => ({ 
                      ...prev, 
                      hasBarcode: checked ? true : null 
                    }))
                  }
                />
                <Label htmlFor="hasBarcode" className="cursor-pointer">
                  Avec code-barres
                </Label>
              </div>
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="noBarcode"
                  checked={filters.hasBarcode === false}
                  onCheckedChange={(checked) => 
                    setFilters(prev => ({ 
                      ...prev, 
                      hasBarcode: checked ? false : null 
                    }))
                  }
                />
                <Label htmlFor="noBarcode" className="cursor-pointer">
                  Sans code-barres
                </Label>
              </div>
            </div>
          </div>
        </div>

        <DialogFooter className="flex justify-between">
          <Button variant="outline" onClick={handleReset}>
            Réinitialiser
          </Button>
          <div className="flex gap-2">
            <Button variant="outline" onClick={onClose}>
              Annuler
            </Button>
            <Button onClick={handleApply}>
              Appliquer les filtres
            </Button>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
