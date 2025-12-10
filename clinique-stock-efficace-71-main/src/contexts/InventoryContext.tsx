import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';

interface InventoryItem {
  id: string;
  name: string;
  currentStock: number;
  alertThreshold: number;
  expiryDate: string;
  supplier: string;
  barcode: string;
  image?: string;
  orderStatus?: "pending_delivery" | null; // New field to track order status
}

interface Supplier {
  name: string;
  email: string;
  phone: string;
  address: string;
  status: "active" | "inactive";
  lastOrder: string;
}

interface OrderItem {
  id: string;
  name: string;
  quantity: number;
  supplier: string;
  category: string;
}

interface Order {
  id: string;
  supplier: string;
  items: OrderItem[];
  status: "draft" | "sent" | "received" | "pending_delivery" | "cancelled";
  createdDate: string;
  sentDate?: string;
  total: number;
}

interface InventoryContextType {
  inventoryItems: InventoryItem[];
  setInventoryItems: React.Dispatch<React.SetStateAction<InventoryItem[]>>;
  suppliers: Supplier[];
  orders: Order[];
  addItem: (item: InventoryItem) => void;
  editItem: (id: string, updatedItem: InventoryItem) => void;
  deleteItem: (id: string) => void;
  addSupplier: (supplier: Omit<Supplier, 'lastOrder'>) => void;
  addOrder: (orderData: { supplier: string; items: Array<{ itemId: string; itemName: string; quantity: number; }> }) => void;
  updateOrderStatus: (orderId: string, status: Order['status']) => void;
  getStockStats: () => {
    totalItems: number;
    lowStock: number;
    expiringSoon: number;
    outOfStock: number;
  };
}

const InventoryContext = createContext<InventoryContextType | undefined>(undefined);

export const useInventory = () => {
  const context = useContext(InventoryContext);
  if (context === undefined) {
    throw new Error('useInventory must be used within an InventoryProvider');
  }
  return context;
};

// Utility functions for localStorage
const ORDERS_STORAGE_KEY = 'dentalstock-orders';
const INVENTORY_STORAGE_KEY = 'dentalstock-inventory';

const loadOrdersFromStorage = (): Order[] => {
  try {
    const storedOrders = localStorage.getItem(ORDERS_STORAGE_KEY);
    console.log('Raw stored orders from localStorage:', storedOrders);
    if (storedOrders && storedOrders !== 'undefined' && storedOrders !== 'null') {
      const parsedOrders = JSON.parse(storedOrders);
      console.log('Parsed orders:', parsedOrders);
      return Array.isArray(parsedOrders) ? parsedOrders : [];
    }
    console.log('No valid orders found in localStorage, returning empty array');
    return [];
  } catch (error) {
    console.error('Error loading orders from localStorage:', error);
    return [];
  }
};

const saveOrdersToStorage = (orders: Order[]) => {
  try {
    console.log('Saving orders to localStorage:', orders);
    localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(orders));
    console.log('Orders saved successfully to localStorage');
  } catch (error) {
    console.error('Error saving orders to localStorage:', error);
  }
};

const loadInventoryFromStorage = (): InventoryItem[] | null => {
  try {
    const storedInventory = localStorage.getItem(INVENTORY_STORAGE_KEY);
    console.log('Loading inventory from localStorage:', !!storedInventory);
    return storedInventory ? JSON.parse(storedInventory) : null;
  } catch (error) {
    console.error('Error loading inventory from localStorage:', error);
    return null;
  }
};

const saveInventoryToStorage = (inventory: InventoryItem[]) => {
  try {
    console.log('Saving inventory to localStorage, items count:', inventory.length);
    localStorage.setItem(INVENTORY_STORAGE_KEY, JSON.stringify(inventory));
  } catch (error) {
    console.error('Error saving inventory to localStorage:', error);
  }
};

export const InventoryProvider = ({ children }: { children: ReactNode }) => {
  const defaultInventoryItems: InventoryItem[] = [
    {
      id: "1",
      name: "Composite A2",
      currentStock: 5,
      alertThreshold: 10,
      expiryDate: "2024-12-15",
      supplier: "Dental Supply Co",
      barcode: "123456789"
    },
    {
      id: "2", 
      name: "Gants nitrile",
      currentStock: 150,
      alertThreshold: 50,
      expiryDate: "2025-06-30",
      supplier: "MedSupply",
      barcode: "987654321"
    },
    {
      id: "3",
      name: "Anesthésique local",
      currentStock: 2,
      alertThreshold: 5,
      expiryDate: "2024-08-20",
      supplier: "PharmaDental",
      barcode: "456789123"
    }
  ];

  // Load inventory from localStorage or use default
  const [inventoryItems, setInventoryItems] = useState<InventoryItem[]>(() => {
    const storedInventory = loadInventoryFromStorage();
    console.log('Initializing inventory, using stored:', !!storedInventory);
    return storedInventory || defaultInventoryItems;
  });

  // Load orders from localStorage
  const [orders, setOrders] = useState<Order[]>(() => {
    const loadedOrders = loadOrdersFromStorage();
    console.log('Initializing orders, loaded count:', loadedOrders.length);
    console.log('Loaded orders:', loadedOrders);
    return loadedOrders;
  });

  // Synchronize inventory with existing orders on initial load
  useEffect(() => {
    console.log('Synchronizing inventory with existing orders on page load');
    if (orders.length > 0) {
      setInventoryItems(prevItems => {
        const updatedItems = prevItems.map(item => {
          // Find if this item is in any pending delivery order
          const pendingOrder = orders.find(order => 
            order.status === "pending_delivery" && 
            order.items.some(orderItem => orderItem.id === item.id)
          );
          
          if (pendingOrder) {
            console.log(`Setting ${item.name} to pending delivery status due to existing order`);
            return { ...item, orderStatus: "pending_delivery" as const };
          }
          
          // If no pending order, make sure orderStatus is null
          return { ...item, orderStatus: null };
        });
        
        console.log('Inventory synchronized with existing orders:', updatedItems);
        return updatedItems;
      });
    }
  }, []); // Run only once on component mount

  // Save inventory to localStorage whenever it changes
  useEffect(() => {
    console.log('Inventory changed, saving to localStorage');
    saveInventoryToStorage(inventoryItems);
  }, [inventoryItems]);

  // Save orders to localStorage whenever they change
  useEffect(() => {
    console.log('Orders changed, saving to localStorage, count:', orders.length);
    console.log('Orders being saved:', orders);
    saveOrdersToStorage(orders);
  }, [orders]);

  const [suppliers, setSuppliers] = useState<Supplier[]>([
    {
      name: "Dental Supply Co",
      email: "contact@dentalsupply.com",
      phone: "+33 1 23 45 67 89",
      address: "15 Rue de la Santé, 75014 Paris",
      lastOrder: "2024-06-20",
      status: "active"
    },
    {
      name: "MedSupply",
      email: "orders@medsupply.fr",
      phone: "+33 1 98 76 54 32",
      address: "42 Avenue des Consommables, 69001 Lyon",
      lastOrder: "2024-06-18",
      status: "active"
    },
    {
      name: "PharmaDental",
      email: "service@pharmadental.fr",
      phone: "+33 4 56 78 90 12",
      address: "8 Boulevard Médical, 13001 Marseille",
      lastOrder: "2024-06-15",
      status: "active"
    }
  ]);

  const addItem = (newItem: InventoryItem) => {
    setInventoryItems(prev => [...prev, newItem]);
  };

  const editItem = (id: string, updatedItem: InventoryItem) => {
    setInventoryItems(prev => 
      prev.map(item => item.id === id ? updatedItem : item)
    );
  };

  const deleteItem = (id: string) => {
    setInventoryItems(prev => prev.filter(item => item.id !== id));
  };

  const addSupplier = (supplierData: Omit<Supplier, 'lastOrder'>) => {
    const newSupplier: Supplier = {
      ...supplierData,
      lastOrder: new Date().toISOString().split('T')[0]
    };
    setSuppliers(prev => [...prev, newSupplier]);
  };

  const addOrder = (orderData: { supplier: string; items: Array<{ itemId: string; itemName: string; quantity: number; }> }) => {
    const newOrder: Order = {
      id: Date.now().toString(),
      supplier: orderData.supplier,
      items: orderData.items.map(item => ({
        id: item.itemId,
        name: item.itemName,
        quantity: item.quantity,
        supplier: orderData.supplier,
        category: "dental"
      })),
      status: "draft",
      createdDate: new Date().toISOString().split('T')[0],
      total: 0
    };
    console.log('Adding new order:', newOrder);
    setOrders(prev => {
      const updated = [...prev, newOrder];
      console.log('Updated orders array:', updated);
      return updated;
    });
  };

  const updateOrderStatus = (orderId: string, status: Order['status']) => {
    console.log(`updateOrderStatus called: orderId=${orderId}, status=${status}`);
    
    // Find the order to update
    const orderToUpdate = orders.find(o => o.id === orderId);
    if (!orderToUpdate) {
      console.error(`Order with id ${orderId} not found`);
      return;
    }

    console.log('Order found, updating status for order:', orderToUpdate);

    // Update the order status
    setOrders(prev => {
      const updated = prev.map(order => 
        order.id === orderId ? { 
          ...order, 
          status,
          sentDate: status === "sent" ? new Date().toISOString().split('T')[0] : order.sentDate
        } : order
      );
      console.log('Orders after status update:', updated);
      return updated;
    });

    // Update inventory items based on order status
    setInventoryItems(prevItems => {
      console.log(`Updating inventory for order ${orderId} with status ${status}`);
      console.log('Current inventory before update:', prevItems);
      
      const updatedItems = prevItems.map(item => {
        const orderItem = orderToUpdate.items.find(oi => oi.id === item.id);
        if (orderItem) {
          console.log(`Found item ${item.name} in order, current status: ${item.orderStatus}`);
          
          if (status === "pending_delivery") {
            console.log(`Setting ${item.name} to pending delivery`);
            return { ...item, orderStatus: "pending_delivery" as const };
          } else if (status === "received") {
            const updatedStock = item.currentStock + orderItem.quantity;
            console.log(`Updating ${item.name} stock from ${item.currentStock} to ${updatedStock}`);
            return { 
              ...item, 
              currentStock: updatedStock,
              orderStatus: null 
            };
          } else if (status === "sent") {
            console.log(`Order sent for ${item.name}, keeping current status`);
            return item;
          }
        }
        return item;
      });
      
      console.log('Inventory after update:', updatedItems);
      return updatedItems;
    });
  };

  const isExpired = (expiryDate: string) => {
    const today = new Date();
    const expiry = new Date(expiryDate);
    return expiry < today;
  };

  const getStockStats = () => {
    const totalItems = inventoryItems.length;
    let lowStock = 0;
    let expiringSoon = 0;
    let outOfStock = 0;

    const thirtyDaysFromNow = new Date();
    thirtyDaysFromNow.setDate(thirtyDaysFromNow.getDate() + 30);

    inventoryItems.forEach(item => {
      // Skip items that are pending delivery for stock calculations
      if (item.orderStatus === "pending_delivery") {
        return;
      }
      
      if (item.currentStock === 0) {
        outOfStock++;
      } else if (item.currentStock <= item.alertThreshold) {
        lowStock++;
      }

      const expiryDate = new Date(item.expiryDate);
      if (expiryDate <= thirtyDaysFromNow && !isExpired(item.expiryDate)) {
        expiringSoon++;
      }
    });

    return { totalItems, lowStock, expiringSoon, outOfStock };
  };

  const value = {
    inventoryItems,
    setInventoryItems,
    suppliers,
    orders,
    addItem,
    editItem,
    deleteItem,
    addSupplier,
    addOrder,
    updateOrderStatus,
    getStockStats,
  };

  return (
    <InventoryContext.Provider value={value}>
      {children}
    </InventoryContext.Provider>
  );
};
