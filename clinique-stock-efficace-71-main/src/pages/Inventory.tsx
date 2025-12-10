import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { 
  Package, 
  Search, 
  Filter, 
  Plus, 
  Scan,
  AlertTriangle,
  Calendar,
  Edit,
  Trash2,
  ArrowLeft
} from "lucide-react";
import { useNavigate, useLocation } from "react-router-dom";
import { ScannerSheet } from "@/components/ScannerSheet";
import { AddItemDialog } from "@/components/AddItemDialog";
import { AdvancedFiltersDialog, AdvancedFilters } from "@/components/AdvancedFiltersDialog";
import { useInventory } from "@/contexts/InventoryContext";
import { useToast } from "@/hooks/use-toast";

const Inventory = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchTerm, setSearchTerm] = useState("");
  const [isScannerOpen, setIsScannerOpen] = useState(false);
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isAdvancedFiltersOpen, setIsAdvancedFiltersOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<any>(null);
  const [advancedFilters, setAdvancedFilters] = useState<AdvancedFilters>({
    stockStatus: [],
    minStock: null,
    maxStock: null,
    supplier: "",
    expiryFromDate: null,
    expiryToDate: null,
    hasBarcode: null,
  });

  const { inventoryItems, addItem, editItem, deleteItem } = useInventory();
  const { toast } = useToast();

  // Check if we need to filter by supplier from navigation state
  useEffect(() => {
    if (location.state?.filterBySupplier) {
      setAdvancedFilters(prev => ({
        ...prev,
        supplier: location.state.filterBySupplier
      }));
    }
  }, [location.state]);

  const suppliers = Array.from(new Set(inventoryItems.map(item => item.supplier)));

  const isExpired = (expiryDate: string) => {
    const today = new Date();
    const expiry = new Date(expiryDate);
    return expiry < today;
  };

  const getStockStatus = (item: any) => {
    if (isExpired(item.expiryDate)) {
      return { status: "expired", color: "bg-gray-500", text: "Expiré" };
    }
    
    // Check if item is pending delivery
    if (item.orderStatus === "pending_delivery") {
      return { status: "pending", color: "bg-blue-500", text: "En attente de livraison" };
    }
    
    if (item.currentStock === 0) return { status: "out", color: "bg-red-500", text: "Rupture" };
    if (item.currentStock <= item.alertThreshold) return { status: "low", color: "bg-yellow-500", text: "Stock faible" };
    return { status: "ok", color: "bg-green-500", text: "En stock" };
  };

  const applyAdvancedFilters = (item: any, filters: AdvancedFilters) => {
    const stockStatus = getStockStatus(item);
    
    if (filters.stockStatus.length > 0 && !filters.stockStatus.includes(stockStatus.status)) {
      return false;
    }
    
    if (filters.minStock !== null && item.currentStock < filters.minStock) {
      return false;
    }
    if (filters.maxStock !== null && item.currentStock > filters.maxStock) {
      return false;
    }
    
    if (filters.supplier && item.supplier !== filters.supplier) {
      return false;
    }
    
    const itemExpiryDate = new Date(item.expiryDate);
    if (filters.expiryFromDate && itemExpiryDate < filters.expiryFromDate) {
      return false;
    }
    if (filters.expiryToDate && itemExpiryDate > filters.expiryToDate) {
      return false;
    }
    
    if (filters.hasBarcode === true && !item.barcode) {
      return false;
    }
    if (filters.hasBarcode === false && item.barcode) {
      return false;
    }
    
    return true;
  };

  const filteredItems = inventoryItems.filter(item => {
    const matchesSearch = item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         item.barcode.includes(searchTerm);
    const matchesAdvancedFilters = applyAdvancedFilters(item, advancedFilters);
    
    return matchesSearch && matchesAdvancedFilters;
  });

  const handleEditItem = (item: any) => {
    setEditingItem(item);
    setIsAddDialogOpen(true);
  };

  const handleDeleteItem = (id: string, itemName: string) => {
    deleteItem(id);
    toast({
      title: "Article supprimé",
      description: `${itemName} a été supprimé de l'inventaire.`,
    });
  };

  const handleSaveItem = (item: any) => {
    if (editingItem) {
      editItem(editingItem.id, item);
      toast({
        title: "Article modifié",
        description: `${item.name} a été mis à jour.`,
      });
      setEditingItem(null);
    } else {
      addItem(item);
      toast({
        title: "Article ajouté",
        description: `${item.name} a été ajouté à l'inventaire.`,
      });
    }
    setIsAddDialogOpen(false);
  };

  const handleApplyAdvancedFilters = (filters: AdvancedFilters) => {
    setAdvancedFilters(filters);
  };

  const hasActiveFilters = () => {
    return advancedFilters.stockStatus.length > 0 ||
           advancedFilters.minStock !== null ||
           advancedFilters.maxStock !== null ||
           advancedFilters.supplier !== "" ||
           advancedFilters.expiryFromDate !== null ||
           advancedFilters.expiryToDate !== null ||
           advancedFilters.hasBarcode !== null;
  };

  const clearAdvancedFilters = () => {
    setAdvancedFilters({
      stockStatus: [],
      minStock: null,
      maxStock: null,
      supplier: "",
      expiryFromDate: null,
      expiryToDate: null,
      hasBarcode: null,
    });
  };

  const handleGoBack = () => {
    navigate('/', { state: { showDashboard: true } });
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <div className="flex items-center space-x-4">
              <button 
                onClick={handleGoBack}
                className="flex items-center text-gray-600 hover:text-gray-900 transition-colors"
              >
                <ArrowLeft className="w-5 h-5 mr-2" />
                Retour au tableau de bord
              </button>
            </div>
            <div className="flex items-center space-x-4">
              <Button onClick={() => setIsScannerOpen(true)}>
                <Scan className="w-4 h-4 mr-2" />
                Scanner article
              </Button>
              <Button onClick={() => setIsAddDialogOpen(true)}>
                <Plus className="w-4 h-4 mr-2" />
                Ajouter article
              </Button>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Inventaire</h1>
          <p className="text-gray-600">Gestion complète de votre stock de matériaux dentaires</p>
        </div>

        {/* Filtres et recherche */}
        <Card className="mb-8">
          <CardContent className="p-6">
            <div className="flex flex-col lg:flex-row gap-4">
              <div className="flex-1">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                  <Input
                    placeholder="Rechercher par nom ou code-barres..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10"
                  />
                </div>
              </div>
              
              <Button 
                variant={hasActiveFilters() ? "default" : "outline"}
                onClick={() => setIsAdvancedFiltersOpen(true)}
              >
                <Filter className="w-4 h-4 mr-2" />
                Filtres
                {hasActiveFilters() && (
                  <Badge variant="secondary" className="ml-2 px-1 py-0 text-xs">
                    Actifs
                  </Badge>
                )}
              </Button>
            </div>
            
            {/* Active filters indicator */}
            {hasActiveFilters() && (
              <div className="mt-4 flex items-center gap-2 flex-wrap">
                <span className="text-sm text-gray-600">Filtres actifs:</span>
                {advancedFilters.stockStatus.length > 0 && (
                  <Badge variant="secondary">
                    Statut: {advancedFilters.stockStatus.join(", ")}
                  </Badge>
                )}
                {advancedFilters.supplier && (
                  <Badge variant="secondary">
                    Fournisseur: {advancedFilters.supplier}
                  </Badge>
                )}
                {(advancedFilters.minStock !== null || advancedFilters.maxStock !== null) && (
                  <Badge variant="secondary">
                    Stock: {advancedFilters.minStock || 0}-{advancedFilters.maxStock || "∞"}
                  </Badge>
                )}
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={clearAdvancedFilters}
                  className="h-6 px-2 text-xs"
                >
                  Effacer tout
                </Button>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Table des articles */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <span>Articles ({filteredItems.length})</span>
              <Package className="w-5 h-5" />
            </CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Article</TableHead>
                  <TableHead>Code-barres</TableHead>
                  <TableHead>Stock actuel</TableHead>
                  <TableHead>Seuil d'alerte</TableHead>
                  <TableHead>Date d'expiration</TableHead>
                  <TableHead>Fournisseur</TableHead>
                  <TableHead>Statut</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredItems.map((item) => {
                  const stockStatus = getStockStatus(item);
                  const expired = isExpired(item.expiryDate);
                  return (
                    <TableRow key={item.id} className={
                      expired ? "bg-gray-50" :
                      stockStatus.status === "pending" ? "bg-blue-50" :
                      stockStatus.status === "out" ? "bg-red-50" :
                      stockStatus.status === "low" ? "bg-yellow-50" : ""
                    }>
                      <TableCell>
                        <div className="flex items-center space-x-3">
                          <div className="w-8 h-8 bg-gray-200 rounded flex items-center justify-center">
                            <Package className="w-4 h-4 text-gray-500" />
                          </div>
                          <div>
                            <div className="font-medium">{item.name}</div>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell className="font-mono text-sm">{item.barcode}</TableCell>
                      <TableCell>
                        <span className={`font-semibold ${
                          expired ? "text-gray-600" :
                          stockStatus.status === "pending" ? "text-blue-600" :
                          stockStatus.status === "out" ? "text-red-600" : 
                          stockStatus.status === "low" ? "text-yellow-600" : "text-green-600"
                        }`}>
                          {item.currentStock}
                        </span>
                      </TableCell>
                      <TableCell>{item.alertThreshold}</TableCell>
                      <TableCell>
                        <div className={`flex items-center ${expired ? "text-red-600" : ""}`}>
                          <Calendar className="w-3 h-3 mr-1 text-gray-400" />
                          {new Date(item.expiryDate).toLocaleDateString('fr-FR')}
                          {expired && <AlertTriangle className="w-3 h-3 ml-1 text-red-500" />}
                        </div>
                      </TableCell>
                      <TableCell>{item.supplier}</TableCell>
                      <TableCell>
                        <Badge className={`${stockStatus.color} text-white`}>
                          {stockStatus.text}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end space-x-2">
                          <Button 
                            variant="ghost" 
                            size="sm"
                            onClick={() => handleEditItem(item)}
                          >
                            <Edit className="w-4 h-4" />
                          </Button>
                          <AlertDialog>
                            <AlertDialogTrigger asChild>
                              <Button variant="ghost" size="sm" className="text-red-600 hover:text-red-800">
                                <Trash2 className="w-4 h-4" />
                              </Button>
                            </AlertDialogTrigger>
                            <AlertDialogContent>
                              <AlertDialogHeader>
                                <AlertDialogTitle>Supprimer l'article</AlertDialogTitle>
                                <AlertDialogDescription>
                                  Êtes-vous sûr de vouloir supprimer "{item.name}" ? Cette action ne peut pas être annulée.
                                </AlertDialogDescription>
                              </AlertDialogHeader>
                              <AlertDialogFooter>
                                <AlertDialogCancel>Annuler</AlertDialogCancel>
                                <AlertDialogAction
                                  onClick={() => handleDeleteItem(item.id, item.name)}
                                  className="bg-red-600 hover:bg-red-700"
                                >
                                  Supprimer
                                </AlertDialogAction>
                              </AlertDialogFooter>
                            </AlertDialogContent>
                          </AlertDialog>
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>

      <ScannerSheet 
        isOpen={isScannerOpen} 
        onClose={() => setIsScannerOpen(false)} 
      />
      
      <AddItemDialog 
        isOpen={isAddDialogOpen} 
        onClose={() => {
          setIsAddDialogOpen(false);
          setEditingItem(null);
        }} 
        onAdd={handleSaveItem}
        editingItem={editingItem}
      />

      <AdvancedFiltersDialog
        isOpen={isAdvancedFiltersOpen}
        onClose={() => setIsAdvancedFiltersOpen(false)}
        onApplyFilters={handleApplyAdvancedFilters}
        suppliers={suppliers}
      />
    </div>
  );
};

export default Inventory;
