import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { 
  Package, 
  AlertTriangle, 
  Calendar, 
  Scan,
  Users,
  LogOut,
  Plus,
  Search,
  Filter,
  TrendingDown,
  TrendingUp,
  Building,
  ShoppingCart
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Link } from "react-router-dom";
import { ScannerSheet } from "./ScannerSheet";
import { useInventory } from "@/contexts/InventoryContext";

interface DashboardProps {
  onLogout: () => void;
}

export const Dashboard = ({ onLogout }: DashboardProps) => {
  const [searchTerm, setSearchTerm] = useState("");
  const [isScannerOpen, setIsScannerOpen] = useState(false);
  const { getStockStats, inventoryItems } = useInventory();

  // Get real data from inventory context
  const stockStats = getStockStats();

  // Filter items based on search term
  const filteredItems = inventoryItems.filter(item =>
    item.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Get items for different tabs
  const getLowStockItems = () => {
    return inventoryItems.filter(item => 
      item.currentStock > 0 && item.currentStock <= item.alertThreshold
    );
  };

  const getExpiredItems = () => {
    const today = new Date();
    return inventoryItems.filter(item => {
      const expiryDate = new Date(item.expiryDate);
      return expiryDate < today;
    });
  };

  const getOutOfStockItems = () => {
    return inventoryItems.filter(item => item.currentStock === 0);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <div className="flex items-center space-x-4">
              <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center">
                <Package className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">DentalStock Manager</h1>
                <p className="text-sm text-gray-500">Tableau de bord principal</p>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <Button onClick={onLogout} variant="ghost" size="sm">
                <LogOut className="w-4 h-4 mr-2" />
                Déconnexion
              </Button>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Navigation rapide */}
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-8">
          <Link to="/inventory">
            <Card className="hover:shadow-lg transition-shadow cursor-pointer">
              <CardContent className="p-4 text-center">
                <Package className="w-8 h-8 text-blue-600 mx-auto mb-2" />
                <h3 className="font-semibold">Inventaire</h3>
                <p className="text-sm text-gray-500">Gérer le stock</p>
              </CardContent>
            </Card>
          </Link>
          
          <Link to="/suppliers">
            <Card className="hover:shadow-lg transition-shadow cursor-pointer">
              <CardContent className="p-4 text-center">
                <Building className="w-8 h-8 text-purple-600 mx-auto mb-2" />
                <h3 className="font-semibold">Fournisseurs</h3>
                <p className="text-sm text-gray-500">Contacts</p>
              </CardContent>
            </Card>
          </Link>
          
          <Link to="/orders">
            <Card className="hover:shadow-lg transition-shadow cursor-pointer">
              <CardContent className="p-4 text-center">
                <ShoppingCart className="w-8 h-8 text-orange-600 mx-auto mb-2" />
                <h3 className="font-semibold">Commandes</h3>
                <p className="text-sm text-gray-500">Réapprovisionner</p>
              </CardContent>
            </Card>
          </Link>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Stock Total</CardTitle>
              <Package className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stockStats.totalItems}</div>
              <p className="text-xs text-muted-foreground">
                <TrendingUp className="inline w-3 h-3 mr-1 text-green-500" />
                +12% ce mois
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Stock Faible</CardTitle>
              <AlertTriangle className="h-4 w-4 text-orange-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-orange-600">{stockStats.lowStock}</div>
              <p className="text-xs text-muted-foreground">
                Nécessite attention
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Expire Bientôt</CardTitle>
              <Calendar className="h-4 w-4 text-yellow-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-yellow-600">{stockStats.expiringSoon}</div>
              <p className="text-xs text-muted-foreground">
                Dans les 30 jours
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Rupture</CardTitle>
              <TrendingDown className="h-4 w-4 text-red-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-red-600">{stockStats.outOfStock}</div>
              <p className="text-xs text-muted-foreground">
                Commande urgente
              </p>
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle>Gestion du Stock</CardTitle>
                    <CardDescription>
                      Rechercher et gérer vos matériaux dentaires
                    </CardDescription>
                  </div>
                  <Link to="/inventory">
                    <Button>
                      <Plus className="w-4 h-4 mr-2" />
                      Ajouter
                    </Button>
                  </Link>
                </div>
              </CardHeader>
              <CardContent>
                <div className="flex items-center space-x-4 mb-6">
                  <div className="relative flex-1">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                    <Input
                      placeholder="Rechercher un matériau..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="pl-10"
                    />
                  </div>
                  <Button variant="outline" size="sm">
                    <Filter className="w-4 h-4 mr-2" />
                    Filtrer
                  </Button>
                </div>

                <Tabs defaultValue="low" className="w-full">
                  <TabsList className="grid w-full grid-cols-4">
                    <TabsTrigger value="low">Stock Faible</TabsTrigger>
                    <TabsTrigger value="expired">Périmé</TabsTrigger>
                    <TabsTrigger value="orders">Commandes</TabsTrigger>
                    <TabsTrigger value="outofstock">Rupture</TabsTrigger>
                  </TabsList>

                  <TabsContent value="low" className="space-y-4 mt-4">
                    {getLowStockItems().map((item, index) => (
                      <div key={index} className="flex items-center justify-between p-4 border rounded-lg bg-yellow-50">
                        <div className="flex items-center space-x-4">
                          <div className="w-10 h-10 bg-yellow-100 rounded-lg flex items-center justify-center">
                            <Package className="w-5 h-5 text-yellow-600" />
                          </div>
                          <div>
                            <h3 className="font-medium">{item.name}</h3>
                            <p className="text-sm text-gray-500">Stock: {item.currentStock} / Seuil: {item.alertThreshold}</p>
                          </div>
                        </div>
                        <Badge variant="outline" className="bg-yellow-500 text-white">Stock faible</Badge>
                      </div>
                    ))}
                    {getLowStockItems().length === 0 && (
                      <p className="text-center text-gray-500 py-4">Aucun article en stock faible</p>
                    )}
                  </TabsContent>

                  <TabsContent value="expired" className="space-y-4 mt-4">
                    {getExpiredItems().map((item, index) => (
                      <div key={index} className="flex items-center justify-between p-4 border rounded-lg bg-gray-50">
                        <div className="flex items-center space-x-4">
                          <div className="w-10 h-10 bg-gray-100 rounded-lg flex items-center justify-center">
                            <Package className="w-5 h-5 text-gray-600" />
                          </div>
                          <div>
                            <h3 className="font-medium">{item.name}</h3>
                            <p className="text-sm text-red-600">Expiré le: {new Date(item.expiryDate).toLocaleDateString('fr-FR')}</p>
                          </div>
                        </div>
                        <Badge variant="outline" className="bg-gray-500 text-white">Expiré</Badge>
                      </div>
                    ))}
                    {getExpiredItems().length === 0 && (
                      <p className="text-center text-gray-500 py-4">Aucun article expiré</p>
                    )}
                  </TabsContent>

                  <TabsContent value="orders" className="space-y-4 mt-4">
                    {getOutOfStockItems().map((item, index) => (
                      <div key={index} className="flex items-center justify-between p-4 border rounded-lg bg-red-50">
                        <div className="flex items-center space-x-4">
                          <div className="w-10 h-10 bg-red-100 rounded-lg flex items-center justify-center">
                            <Package className="w-5 h-5 text-red-600" />
                          </div>
                          <div>
                            <h3 className="font-medium">{item.name}</h3>
                            <p className="text-sm text-gray-500">Rupture de stock - Commande urgente</p>
                          </div>
                        </div>
                        <Badge variant="destructive">Rupture</Badge>
                      </div>
                    ))}
                    {getOutOfStockItems().length === 0 && (
                      <p className="text-center text-gray-500 py-4">Aucune commande</p>
                    )}
                  </TabsContent>

                  <TabsContent value="outofstock" className="space-y-4 mt-4">
                    {getOutOfStockItems().map((item, index) => (
                      <div key={index} className="flex items-center justify-between p-4 border rounded-lg bg-red-50">
                        <div className="flex items-center space-x-4">
                          <div className="w-10 h-10 bg-red-100 rounded-lg flex items-center justify-center">
                            <Package className="w-5 h-5 text-red-600" />
                          </div>
                          <div>
                            <h3 className="font-medium">{item.name}</h3>
                            <p className="text-sm text-gray-500">Stock: 0 - Rupture complète</p>
                          </div>
                        </div>
                        <Badge variant="destructive">Rupture</Badge>
                      </div>
                    ))}
                    {getOutOfStockItems().length === 0 && (
                      <p className="text-center text-gray-500 py-4">Aucune rupture de stock</p>
                    )}
                  </TabsContent>
                </Tabs>
              </CardContent>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Quick Actions */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Actions Rapides</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <Button 
                  className="w-full justify-start" 
                  variant="outline"
                  onClick={() => setIsScannerOpen(true)}
                >
                  <Scan className="w-4 h-4 mr-2" />
                  Scanner Code-Barres
                </Button>
                <Link to="/inventory" className="block">
                  <Button className="w-full justify-start" variant="outline">
                    <Plus className="w-4 h-4 mr-2" />
                    Ajouter Matériau
                  </Button>
                </Link>
                <Link to="/suppliers" className="block">
                  <Button className="w-full justify-start" variant="outline">
                    <Users className="w-4 h-4 mr-2" />
                    Gérer Fournisseurs
                  </Button>
                </Link>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      {/* Scanner Sheet */}
      <ScannerSheet 
        isOpen={isScannerOpen} 
        onClose={() => setIsScannerOpen(false)} 
      />
    </div>
  );
};
