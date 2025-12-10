
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { 
  ArrowLeft,
  Package,
  Calendar,
  Building,
  Plus,
  Check,
  Clock,
  Send
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useInventory } from "@/contexts/InventoryContext";
import { CreateOrderDialog } from "@/components/CreateOrderDialog";
import { useToast } from "@/hooks/use-toast";

const Orders = () => {
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState("");
  const [isCreateOrderOpen, setIsCreateOrderOpen] = useState(false);
  const { orders, addOrder, updateOrderStatus } = useInventory();
  const { toast } = useToast();

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "draft":
        return <Badge variant="secondary">Brouillon</Badge>;
      case "sent":
        return <Badge className="bg-blue-500">Envoyée</Badge>;
      case "received":
        return <Badge className="bg-green-500">Reçue</Badge>;
      case "pending_delivery":
        return <Badge className="bg-yellow-500">En attente de livraison</Badge>;
      case "cancelled":
        return <Badge variant="destructive">Annulée</Badge>;
      default:
        return <Badge variant="secondary">Inconnu</Badge>;
    }
  };

  const handleGoBack = () => {
    navigate('/', { state: { showDashboard: true } });
  };

  const handleCreateOrder = (orderData: { supplier: string; items: Array<{ itemId: string; itemName: string; quantity: number; }> }) => {
    addOrder(orderData);
  };

  const handleStatusUpdate = (orderId: string, newStatus: "sent" | "received" | "pending_delivery") => {
    updateOrderStatus(orderId, newStatus);
    let statusText = "";
    switch (newStatus) {
      case "sent":
        statusText = "envoyée";
        break;
      case "received":
        statusText = "reçue";
        break;
      case "pending_delivery":
        statusText = "en attente de livraison";
        break;
    }
    toast({
      title: "Statut mis à jour",
      description: `La commande a été marquée comme ${statusText}.`,
    });
  };

  const filteredOrders = orders.filter(order => 
    order.supplier.toLowerCase().includes(searchTerm.toLowerCase()) ||
    order.id.toLowerCase().includes(searchTerm.toLowerCase())
  );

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
            <Button onClick={() => setIsCreateOrderOpen(true)}>
              <Plus className="w-4 h-4 mr-2" />
              Nouvelle commande
            </Button>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Historique des commandes</h1>
          <p className="text-gray-600">Gérez vos commandes et leur statut de livraison</p>
        </div>

        <div className="space-y-6">
          <Card>
            <CardContent className="p-6">
              <Input
                placeholder="Rechercher une commande..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="max-w-md"
              />
            </CardContent>
          </Card>

          {orders.length === 0 ? (
            <Card>
              <CardContent className="p-8 text-center">
                <Package className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">Aucune commande</h3>
                <p className="text-gray-500">Vous n'avez encore passé aucune commande.</p>
                <Button className="mt-4" onClick={() => setIsCreateOrderOpen(true)}>
                  <Plus className="w-4 h-4 mr-2" />
                  Passer votre première commande
                </Button>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-4">
              {filteredOrders.map((order) => (
                <Card key={order.id}>
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between mb-4">
                      <div>
                        <h3 className="text-lg font-semibold">Commande #{order.id}</h3>
                        <p className="text-gray-600">
                          <Building className="w-4 h-4 inline mr-1" />
                          {order.supplier}
                        </p>
                        <p className="text-sm text-gray-500">
                          <Calendar className="w-4 h-4 inline mr-1" />
                          Créée le {order.createdDate}
                        </p>
                      </div>
                      <div className="text-right">
                        {getStatusBadge(order.status)}
                        <p className="text-sm text-gray-500 mt-1">
                          {order.items.length} article(s)
                        </p>
                      </div>
                    </div>
                    
                    <div className="mb-4">
                      <h4 className="font-medium mb-2">Articles commandés:</h4>
                      <div className="space-y-1">
                        {order.items.map((item) => (
                          <div key={item.id} className="flex justify-between text-sm">
                            <span>{item.name}</span>
                            <span>Qté: {item.quantity}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    {order.status === "draft" && (
                      <div className="flex gap-2 pt-4 border-t">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleStatusUpdate(order.id, "sent")}
                          className="flex items-center gap-1"
                        >
                          <Send className="w-4 h-4" />
                          Envoyer la commande
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleStatusUpdate(order.id, "pending_delivery")}
                          className="flex items-center gap-1"
                        >
                          <Clock className="w-4 h-4" />
                          En attente de livraison
                        </Button>
                        <Button
                          size="sm"
                          onClick={() => handleStatusUpdate(order.id, "received")}
                          className="flex items-center gap-1 bg-green-600 hover:bg-green-700"
                        >
                          <Check className="w-4 h-4" />
                          Marquer comme reçue
                        </Button>
                      </div>
                    )}

                    {order.status === "sent" && (
                      <div className="flex gap-2 pt-4 border-t">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleStatusUpdate(order.id, "pending_delivery")}
                          className="flex items-center gap-1"
                        >
                          <Clock className="w-4 h-4" />
                          En attente de livraison
                        </Button>
                        <Button
                          size="sm"
                          onClick={() => handleStatusUpdate(order.id, "received")}
                          className="flex items-center gap-1 bg-green-600 hover:bg-green-700"
                        >
                          <Check className="w-4 h-4" />
                          Marquer comme reçue
                        </Button>
                      </div>
                    )}

                    {order.status === "pending_delivery" && (
                      <div className="flex gap-2 pt-4 border-t">
                        <Button
                          size="sm"
                          onClick={() => handleStatusUpdate(order.id, "received")}
                          className="flex items-center gap-1 bg-green-600 hover:bg-green-700"
                        >
                          <Check className="w-4 h-4" />
                          Marquer comme reçue
                        </Button>
                      </div>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      </div>

      <CreateOrderDialog
        isOpen={isCreateOrderOpen}
        onClose={() => setIsCreateOrderOpen(false)}
        onCreateOrder={handleCreateOrder}
      />
    </div>
  );
};

export default Orders;
