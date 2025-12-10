
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { 
  Building, 
  Plus, 
  Edit, 
  Trash2, 
  ArrowLeft,
  Phone,
  Mail,
  MapPin,
  Package
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useToast } from "@/hooks/use-toast";
import { useInventory } from "@/contexts/InventoryContext";
import { AddSupplierDialog } from "@/components/AddSupplierDialog";

interface SupplierInfo {
  name: string;
  email: string;
  phone: string;
  address: string;
  itemCount: number;
  lastOrder: string;
  status: "active" | "inactive";
}

const Suppliers = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [searchTerm, setSearchTerm] = useState("");
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const { inventoryItems, suppliers, addSupplier } = useInventory();

  // Calculer les fournisseurs réels basés sur l'inventaire et la liste des fournisseurs
  const getRealSuppliers = (): SupplierInfo[] => {
    const supplierMap = new Map<string, number>();
    
    // Compter les articles par fournisseur
    inventoryItems.forEach(item => {
      const currentCount = supplierMap.get(item.supplier) || 0;
      supplierMap.set(item.supplier, currentCount + 1);
    });

    // Créer la liste des fournisseurs avec leurs informations
    return suppliers.map(supplier => ({
      name: supplier.name,
      email: supplier.email,
      phone: supplier.phone,
      address: supplier.address,
      lastOrder: supplier.lastOrder,
      status: supplier.status,
      itemCount: supplierMap.get(supplier.name) || 0,
    }));
  };

  const suppliersData = getRealSuppliers();

  const filteredSuppliers = suppliersData.filter(supplier =>
    supplier.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    supplier.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleGoBack = () => {
    navigate('/', { state: { showDashboard: true } });
  };

  const handleAddSupplier = (supplierData: any) => {
    addSupplier(supplierData);
  };

  const handleViewArticles = (supplier: SupplierInfo) => {
    toast({
      title: "Articles du fournisseur",
      description: `Affichage des ${supplier.itemCount} articles de ${supplier.name}`,
    });
    // Navigate to inventory page with supplier filter
    navigate('/inventory', { state: { filterBySupplier: supplier.name } });
  };

  const handleContactSupplier = (supplier: SupplierInfo) => {
    // Create mailto link
    const subject = encodeURIComponent(`Contact depuis DentalStock - ${supplier.name}`);
    const body = encodeURIComponent(`Bonjour,\n\nJe vous contacte depuis DentalStock concernant votre catalogue de produits.\n\nCordialement`);
    const mailtoLink = `mailto:${supplier.email}?subject=${subject}&body=${body}`;
    
    window.open(mailtoLink, '_blank');
    
    toast({
      title: "Contact fournisseur",
      description: `Ouverture du client email pour contacter ${supplier.name}`,
    });
  };

  const handleEditSupplier = (supplier: SupplierInfo) => {
    toast({
      title: "Modifier le fournisseur",
      description: `Édition de ${supplier.name}`,
    });
    // TODO: Open edit dialog
    console.log(`Editing supplier: ${supplier.name}`);
  };

  const handleDeleteSupplier = (supplier: SupplierInfo) => {
    if (window.confirm(`Êtes-vous sûr de vouloir supprimer le fournisseur "${supplier.name}" ?`)) {
      toast({
        title: "Fournisseur supprimé",
        description: `${supplier.name} a été supprimé avec succès`,
        variant: "destructive",
      });
      // TODO: Implement actual deletion
      console.log(`Deleting supplier: ${supplier.name}`);
    }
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
            <Button onClick={() => setIsAddDialogOpen(true)}>
              <Plus className="w-4 h-4 mr-2" />
              Nouveau fournisseur
            </Button>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Fournisseurs</h1>
          <p className="text-gray-600">Gérez vos relations avec les fournisseurs</p>
        </div>

        {/* Barre de recherche */}
        <Card className="mb-8">
          <CardContent className="p-6">
            <Input
              placeholder="Rechercher un fournisseur..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="max-w-md"
            />
          </CardContent>
        </Card>

        {/* Liste des fournisseurs */}
        <div className="space-y-6">
          {filteredSuppliers.length === 0 ? (
            <Card>
              <CardContent className="p-6 text-center">
                <p className="text-gray-500">Aucun fournisseur trouvé.</p>
              </CardContent>
            </Card>
          ) : (
            filteredSuppliers.map((supplier, index) => (
              <Card key={index} className="hover:shadow-lg transition-shadow">
                <CardContent className="p-6">
                  <div className="flex items-start justify-between">
                    <div className="flex items-start space-x-4">
                      <div className="w-12 h-12 bg-blue-600 rounded-lg flex items-center justify-center">
                        <Building className="w-6 h-6 text-white" />
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center space-x-3 mb-2">
                          <h3 className="text-xl font-semibold">{supplier.name}</h3>
                          <Badge 
                            variant={supplier.status === "active" ? "default" : "secondary"}
                            className={supplier.status === "active" ? "bg-green-500" : ""}
                          >
                            {supplier.status === "active" ? "Actif" : "Inactif"}
                          </Badge>
                        </div>
                        
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-gray-600">
                          <div className="flex items-center space-x-2">
                            <Mail className="w-4 h-4" />
                            <span>{supplier.email}</span>
                          </div>
                          <div className="flex items-center space-x-2">
                            <Phone className="w-4 h-4" />
                            <span>{supplier.phone}</span>
                          </div>
                          <div className="flex items-center space-x-2">
                            <MapPin className="w-4 h-4" />
                            <span>{supplier.address}</span>
                          </div>
                          <div className="flex items-center space-x-2">
                            <Package className="w-4 h-4" />
                            <span>{supplier.itemCount} articles référencés</span>
                          </div>
                        </div>
                        
                        <div className="mt-3 text-sm text-gray-500">
                          Dernière commande : {new Date(supplier.lastOrder).toLocaleDateString('fr-FR')}
                        </div>
                      </div>
                    </div>
                    
                    <div className="flex space-x-2">
                      <Button 
                        variant="outline" 
                        size="sm"
                        onClick={() => handleViewArticles(supplier)}
                      >
                        Voir articles
                      </Button>
                      <Button 
                        variant="outline" 
                        size="sm"
                        onClick={() => handleContactSupplier(supplier)}
                      >
                        <Mail className="w-4 h-4 mr-2" />
                        Contacter
                      </Button>
                      <Button 
                        variant="ghost" 
                        size="sm"
                        onClick={() => handleEditSupplier(supplier)}
                      >
                        <Edit className="w-4 h-4" />
                      </Button>
                      <Button 
                        variant="ghost" 
                        size="sm" 
                        className="text-red-600 hover:text-red-800"
                        onClick={() => handleDeleteSupplier(supplier)}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </div>

        {/* Stats des fournisseurs */}
        <Card className="mt-8">
          <CardHeader>
            <CardTitle>Statistiques des fournisseurs</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="text-center">
                <p className="text-2xl font-bold text-blue-600">{suppliersData.length}</p>
                <p className="text-sm text-gray-600">Fournisseurs totaux</p>
              </div>
              <div className="text-center">
                <p className="text-2xl font-bold text-green-600">
                  {suppliersData.filter(s => s.status === "active").length}
                </p>
                <p className="text-sm text-gray-600">Fournisseurs actifs</p>
              </div>
              <div className="text-center">
                <p className="text-2xl font-bold text-orange-600">
                  {suppliersData.reduce((sum, supplier) => sum + supplier.itemCount, 0)}
                </p>
                <p className="text-sm text-gray-600">Articles référencés</p>
              </div>
              <div className="text-center">
                <p className="text-2xl font-bold text-purple-600">
                  {suppliersData.length > 0 ? Math.round(suppliersData.reduce((sum, supplier) => sum + supplier.itemCount, 0) / suppliersData.length) : 0}
                </p>
                <p className="text-sm text-gray-600">Articles par fournisseur</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <AddSupplierDialog
        isOpen={isAddDialogOpen}
        onClose={() => setIsAddDialogOpen(false)}
        onAdd={handleAddSupplier}
      />
    </div>
  );
};

export default Suppliers;
