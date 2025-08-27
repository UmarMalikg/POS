import { useState } from "react";
import "../orders/order.css";

const Purchase = () => {
  const [items, setItems] = useState([]);
  const [itemCode, setItemCode] = useState("");
  const [supplierName, setSupplierName] = useState("");
  const [supplierPhone, setSupplierPhone] = useState("");

  const setItem = async () => {
    if (!itemCode.trim()) return;

    try {
      const response = await fetch(`http://localhost:3001/items/${itemCode}`);
      if (!response.ok) {
        throw new Error("Failed to fetch item");
      }

      const data = await response.json();

      setItems((prevItems) => {
        const existingIndex = prevItems.findIndex(
          (item) => item.itemCode === data.itemCode
        );

        if (existingIndex !== -1) {
          const updatedItems = [...prevItems];
          const existingItem = { ...updatedItems[existingIndex] };
          existingItem.purchaseQuantity += 1;
          updatedItems[existingIndex] = existingItem;
          return updatedItems;
        } else {
          return [
            ...prevItems,
            {
              ...data,
              purchaseQuantity: 1,
              purchasePrice: data.price,
            },
          ];
        }
      });

      setItemCode("");
    } catch (error) {
      console.error("Error fetching item:", error);
    }
  };

  const createPurchase = async () => {
    if (!items || items.length <= 0) return;

    const purchaseItemModel = items.map((item) => ({
      itemCode: item.itemCode,
      name: item.name,
      price: item.purchasePrice || item.price,
      quantity: item.purchaseQuantity || 1,
    }));

    const purchaseModel = {
      supplierName,
      supplierPhone,
      items: purchaseItemModel,
    };

    console.log("Purchase Model", purchaseModel);

    try {
      const response = await fetch("http://localhost:3001/purchases", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(purchaseModel),
      });

      if (!response.ok) {
        throw new Error("Failed to create purchase");
      }

      const result = await response.json();
      console.log("Purchase created:", result);

      setItems([]);
      setSupplierName("");
      setSupplierPhone("");
    } catch (error) {
      console.error("Error creating purchase:", error);
    }
  };

  const updateItemField = (index, field, value) => {
    setItems((prevItems) => {
      const updatedItems = [...prevItems];
      updatedItems[index][field] =
        field === "purchaseQuantity" || field === "purchasePrice"
          ? parseFloat(value) || 0
          : value;
      return updatedItems;
    });
  };

  const calculateSubtotal = () => {
    return items.reduce(
      (sum, item) => sum + item.purchasePrice * item.purchaseQuantity,
      0
    );
  };

  return (
    <div>
      <div className="form">
        <div className="item-adder">
          <input
            type="text"
            value={itemCode}
            onChange={(e) => setItemCode(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                setItem();
              }
            }}
            name="code"
            placeholder="Item Code"
          />
          <button onClick={setItem}>Add</button>
          <button onClick={() => setItems([])}>Clear</button>
        </div>
      </div>

      <table style={{ borderCollapse: "collapse", width: "100%" }}>
        <thead
          style={{
            backgroundColor: "#123A87",
            color: "white",
            textAlign: "left",
          }}
        >
          <tr>
            <th style={{ padding: "10px" }}>ITEM CODE</th>
            <th style={{ padding: "10px" }}>NAME</th>
            <th style={{ padding: "10px" }}>QUANTITY</th>
            <th style={{ padding: "10px" }}>UNIT PRICE</th>
            <th style={{ padding: "10px" }}>TOTAL PRICE</th>
            <th style={{ padding: "10px" }}>ACTIONS</th>
          </tr>
        </thead>
        <tbody>
          {items.map((item, index) => (
            <tr key={index} style={{ borderBottom: "2px solid #ddd" }}>
              <td style={{ padding: "10px", fontWeight: "600" }}>
                {item.itemCode}
              </td>
              <td>{item.name}</td>
              <td>
                <input
                  type="number"
                  min={1}
                  value={item.purchaseQuantity}
                  onChange={(e) =>
                    updateItemField(index, "purchaseQuantity", e.target.value)
                  }
                  style={{ width: "60px" }}
                />
              </td>
              <td>
                <input
                  type="number"
                  min={0}
                  value={item.purchasePrice}
                  onChange={(e) =>
                    updateItemField(index, "purchasePrice", e.target.value)
                  }
                  style={{ width: "70px" }}
                />
              </td>
              <td>{(item.purchaseQuantity * item.purchasePrice).toFixed(2)}</td>
              <td>
                <button
                  onClick={() =>
                    setItems((prev) => prev.filter((_, i) => i !== index))
                  }
                >
                  Delete
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <footer className="footer">
        <div className="cost-row">
          <span>Supplier Name</span>
          <span>
            <input
              type="text"
              value={supplierName}
              onChange={(e) => setSupplierName(e.target.value)}
              placeholder="Supplier Name"
            />
          </span>
        </div>
        <div className="cost-row">
          <span>Supplier Ph#</span>
          <span>
            <input
              type="text"
              value={supplierPhone}
              onChange={(e) => setSupplierPhone(e.target.value)}
              placeholder="Supplier Phone"
            />
          </span>
        </div>
        <div className="total-pay-row">
          <strong>Subtotal:</strong>
          <strong>{calculateSubtotal().toFixed(2)}</strong>
        </div>
        <div
          style={{
            display: "flex",
            justifyContent: "flex-end",
            margin: "10px 40px 5px 0",
          }}
        >
          <button
            style={{
              padding: "10px",
              textAlign: "center",
              fontWeight: "bold",
              borderRadius: "5px",
              border: "none",
              cursor: "pointer",
            }}
            onClick={createPurchase}
          >
            Save Purchase
          </button>
        </div>
      </footer>
    </div>
  );
};

export default Purchase;
