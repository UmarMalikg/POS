import { useState, useEffect, useRef } from "react";
import "./order.css";

const Order = () => {
  const [items, setItems] = useState([]);
  const [itemCode, setItemCode] = useState("");
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [company, setCompany] = useState(null);

  const inputRef = useRef(null);

  useEffect(() => {
    fetch("http://localhost:3001/company")
      .then((res) => res.json())
      .then(setCompany);
  }, []);

  useEffect(() => {
    if (inputRef.current) {
      inputRef.current.focus(); // autofocus item input
    }
  }, [itemCode]);

  const setItem = async () => {
    if (!itemCode.trim()) return;

    try {
      const response = await fetch(`http://localhost:3001/items/${itemCode}`);
      if (!response.ok) throw new Error("Failed to fetch item");

      const data = await response.json();

      setItems((prevItems) => {
        const existingIndex = prevItems.findIndex(
          (item) => item.itemCode === data.itemCode
        );

        if (existingIndex !== -1) {
          const updatedItems = [...prevItems];
          const existingItem = { ...updatedItems[existingIndex] }; // clone the item object
          existingItem.purchaseQuantity += 1;
          updatedItems[existingIndex] = existingItem; // replace with cloned and updated object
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

  const createOrder = async () => {
    if (!items.length) return;

    const saleItemModel = items.map((item) => ({
      itemCode: item.itemCode,
      name: item.name,
      price: item.purchasePrice || item.price,
      quantity: item.purchaseQuantity || 1,
    }));

    const orderModel = {
      customerName,
      customerPhone,
      items: saleItemModel,
    };

    try {
      const response = await fetch("http://localhost:3001/sales", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(orderModel),
      });

      if (!response.ok) throw new Error("Failed to create order");

      const result = await response.json();
      console.log("Order created:", result);

      printSlip(orderModel, company);

      setItems([]);
      setCustomerName("");
      setCustomerPhone("");
    } catch (error) {
      console.error("Error creating order:", error);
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

  const printSlip = (order, company) => {
    const date = new Date().toLocaleString();

    const itemsHtml = order.items
      .map(
        (item) => `
        <tr>
          <td>${item.name}</td>
          <td class="center">${item.quantity}</td>
          <td class="right">${item.price.toFixed(2)}</td>
          <td class="right">${(item.price * item.quantity).toFixed(2)}</td>
        </tr>
      `
      )
      .join("");

    const subtotal = order.items.reduce(
      (sum, item) => sum + item.price * item.quantity,
      0
    );

    const logoUrl = company?.logo
      ? `http://localhost:3001/${company.logo}`
      : "";

    const slipHtml = `
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="UTF-8" />
        <style>
          @media print {
            @page {
              margin: 0;
              size: 80mm auto;
            }
            body {
              margin: 0;
              font-family: "Courier New", Courier, monospace;
              width: 80mm;
              font-size: 12px;
              padding: 5px;
            }
          }

          body {
            font-family: "Courier New", Courier, monospace;
            width: 80mm;
            margin: 0 auto;
            padding: 10px;
            font-size: 12px;
            color: #000;
          }

          h2, h3 {
            text-align: center;
            margin: 5px 0;
            font-weight: bold;
          }

          hr {
            border: none;
            border-top: 1px dashed #000;
            margin: 8px 0;
          }

          table {
            width: 100%;
            border-collapse: collapse;
            margin-top: 5px;
          }

          th, td {
            padding: 4px 0;
            text-align: left;
          }

          th {
            border-bottom: 1px solid #000;
          }

          tfoot td {
            font-weight: bold;
            border-top: 1px solid #000;
            padding-top: 6px;
          }

          .right { text-align: right; }
          .center { text-align: center; }

          .footer {
            margin-top: 10px;
            text-align: center;
            font-size: 12px;
          }

          .company-logo {
            display: block;
            margin: 0 auto 5px;
            width: 40px;
            height: 40px;
            border-radius: 50%;
          }
        </style>
      </head>
      <body>
      <div
      style="
        display: flex;
        align-items: center;
        justify-content: space-between;
        margin: 10px;
      "
    >
      <h2>${company?.name || "RashId Shop"}</h2>
      ${logoUrl ? `<img src="${logoUrl}" class="company-logo" />` : ""}
    </div>       
        <h3>Sales Slip</h3>
        <div>
          <strong>Customer Name:</strong> ${order.customerName || "-"}<br />
          <strong>Customer Phone:</strong> ${order.customerPhone || "-"}<br />
          <strong>Date:</strong> ${date}<br />
        </div>
        <hr />
        <table>
          <thead>
            <tr>
              <th>Item</th>
              <th class="center">Qty</th>
              <th class="right">Unit</th>
              <th class="right">Total</th>
            </tr>
          </thead>
          <tbody>
            ${itemsHtml}
          </tbody>
          <tfoot>
            <tr>
              <td colspan="3" class="right">Subtotal:</td>
              <td class="right">${subtotal.toFixed(2)}</td>
            </tr>
          </tfoot>
        </table>
        <hr />
        <div class="footer">
          Thank you for your purchase!<br />
          Visit us again at ${company?.name || "RashId Shop"}
        </div>
        <script>
          window.onload = function () {
            window.print();
            window.onafterprint = function () {
              window.close();
            };
          };
        </script>
      </body>
    </html>
  `;

    const printWindow = window.open("", "_blank", "width=400,height=600");
    printWindow.document.open();
    printWindow.document.write(slipHtml);
    printWindow.document.close();
  };

  return (
    <div>
      <div className="form">
        <div className="item-adder">
          <input
            type="text"
            autoFocus
            value={itemCode}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                setItem();
              }
            }}
            onChange={(e) => setItemCode(e.target.value)}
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
          <span>Customer Name</span>
          <span>
            <input
              type="text"
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              placeholder="Customer Name"
            />
          </span>
        </div>
        <div className="cost-row">
          <span>Customer Ph#</span>
          <span>
            <input
              type="text"
              value={customerPhone}
              onChange={(e) => setCustomerPhone(e.target.value)}
              placeholder="Customer Phone"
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
            onClick={createOrder}
          >
            Get Slip
          </button>
        </div>
      </footer>
    </div>
  );
};

export default Order;
