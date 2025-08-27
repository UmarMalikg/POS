// import React from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Order from "./components/orders/Order";
import Items from "./components/items/Items";
import Sales from "./components/sales/Sales";
import Purchases from "./components/purchases/Purchases";
import PurchaseRecords from "./components/purchase_records/PurchaseRecords";
import Header from "./components/header/Header";
import Settings from "./components/settings/Settings";

function App() {
  return (
    <BrowserRouter>
      <Header />
      <div className="screen">
        <Routes>
          <Route path="/" element={<Order />} />
          <Route path="/items" element={<Items />} />
          <Route path="/purchases" element={<Purchases />} />
          <Route path="/sales" element={<Sales />} />
          <Route path="/purchase-records" element={<PurchaseRecords />} />
          <Route path="/settings" element={<Settings />} />
        </Routes>
      </div>
    </BrowserRouter>
  );
}

export default App;
