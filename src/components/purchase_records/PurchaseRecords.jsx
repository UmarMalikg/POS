import React, { useEffect, useState, useMemo } from "react";
import TableHead from "../common/TableHead";

const PurchaseRecords = () => {
  const [purchases, setPurchases] = useState([]);

  // Filters
  const [searchSupplierName, setSearchSupplierName] = useState("");
  const [searchSupplierPhone, setSearchSupplierPhone] = useState("");
  const [searchItemCode, setSearchItemCode] = useState("");
  const [searchItemName, setSearchItemName] = useState("");

  // Pagination
  const [pageSize, setPageSize] = useState(10);
  const [currentPage, setCurrentPage] = useState(1);

  useEffect(() => {
    fetch("http://localhost:3001/purchases")
      .then((res) => res.json())
      .then((data) => setPurchases(data))
      .catch((err) => console.error("Failed to fetch purchases:", err));
  }, []);

  const cellStyle = {
    border: "1.5px solid #bbb",
    padding: "10px 12px",
  };

  const headerStyle = {
    backgroundColor: "#123A87",
    color: "white",
    textAlign: "left",
    borderBottom: "3px solid #2E59FF",
  };

  // FILTERING WHOLE PURCHASES (not items individually)
  const filteredPurchases = useMemo(() => {
    const supplierNameFilter = searchSupplierName.toLowerCase();
    const supplierPhoneFilter = searchSupplierPhone.toLowerCase();
    const itemCodeFilter = searchItemCode.toLowerCase();
    const itemNameFilter = searchItemName.toLowerCase();

    return purchases.filter((purchase) => {
      // Check supplier filters first
      const supplierNameMatch = purchase.supplierName
        .toLowerCase()
        .includes(supplierNameFilter);
      const supplierPhoneMatch = purchase.supplierPhone
        .toLowerCase()
        .includes(supplierPhoneFilter);

      // Check if ANY item in this purchase matches item filters
      const itemsMatch = purchase.items.some((item) => {
        return (
          item.itemCode.toLowerCase().includes(itemCodeFilter) &&
          item.name.toLowerCase().includes(itemNameFilter)
        );
      });

      // Return true if supplier info matches AND at least one item matches
      // You can adjust logic here depending on whether you want AND or OR between supplier and item filters
      // Here, we show purchase if supplier info matches AND there is at least one matching item
      // Or if only supplier filters are filled, show if supplier matches
      // Or if only item filters are filled, show if any item matches

      // Logic:
      // - If supplierNameFilter or supplierPhoneFilter is filled, require supplier match
      // - If itemCodeFilter or itemNameFilter is filled, require item match
      // - If neither filter group is filled, show all

      const supplierFiltersFilled =
        supplierNameFilter.length > 0 || supplierPhoneFilter.length > 0;
      const itemFiltersFilled =
        itemCodeFilter.length > 0 || itemNameFilter.length > 0;

      if (supplierFiltersFilled && itemFiltersFilled) {
        // Both filters: supplier AND items must match
        return supplierNameMatch && supplierPhoneMatch && itemsMatch;
      } else if (supplierFiltersFilled) {
        // Only supplier filters: supplier must match
        return supplierNameMatch && supplierPhoneMatch;
      } else if (itemFiltersFilled) {
        // Only item filters: any item must match
        return itemsMatch;
      }

      // No filters = show all
      return true;
    });
  }, [
    purchases,
    searchSupplierName,
    searchSupplierPhone,
    searchItemCode,
    searchItemName,
  ]);

  // Pagination on purchases
  const totalPages = Math.ceil(filteredPurchases.length / pageSize);

  const paginatedPurchases = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filteredPurchases.slice(start, start + pageSize);
  }, [filteredPurchases, currentPage, pageSize]);

  // Delete handler
  const handleDelete = async (purchaseId) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this purchase?"
    );
    if (!confirmed) return;

    try {
      const res = await fetch(`http://localhost:3001/purchases/${purchaseId}`, {
        method: "DELETE",
      });

      if (!res.ok) throw new Error("Failed to delete purchase.");

      setPurchases((prev) => prev.filter((p) => p._id !== purchaseId));
    } catch (error) {
      console.error("Error deleting purchase:", error);
      alert("Could not delete the purchase. Check console for details.");
    }
  };

  return (
    <div>
      {/* Filters */}
      <div
        style={{
          marginBottom: "20px",
          display: "flex",
          flexWrap: "wrap",
          gap: "15px",
        }}
      >
        <input
          type="text"
          placeholder="Filter by Supplier Name"
          value={searchSupplierName}
          onChange={(e) => setSearchSupplierName(e.target.value)}
          style={{ padding: "8px", width: "180px" }}
        />
        <input
          type="text"
          placeholder="Filter by Supplier Phone"
          value={searchSupplierPhone}
          onChange={(e) => setSearchSupplierPhone(e.target.value)}
          style={{ padding: "8px", width: "180px" }}
        />
        <input
          type="text"
          placeholder="Filter by Item Code"
          value={searchItemCode}
          onChange={(e) => setSearchItemCode(e.target.value)}
          style={{ padding: "8px", width: "180px" }}
        />
        <input
          type="text"
          placeholder="Filter by Item Name"
          value={searchItemName}
          onChange={(e) => setSearchItemName(e.target.value)}
          style={{ padding: "8px", width: "180px" }}
        />
        <select
          value={pageSize}
          onChange={(e) => {
            setPageSize(Number(e.target.value));
            setCurrentPage(1);
          }}
          style={{ padding: "8px" }}
        >
          <option value={5}>5 per page</option>
          <option value={10}>10 per page</option>
          <option value={25}>25 per page</option>
          <option value={50}>50 per page</option>
        </select>
      </div>

      {/* Table */}
      <table style={{ borderCollapse: "collapse", width: "100%" }}>
        <thead style={headerStyle}>
          <tr>
            <TableHead text={"SUPPLIER NAME"} />
            <TableHead text={"SUPPLIER PHONE#"} />
            <TableHead text={"ITEM CODE"} />
            <TableHead text={"NAME"} />
            <TableHead text={"QUANTITY"} />
            <TableHead text={"UNIT PRICE"} />
            <TableHead text={"TOTAL PRICE"} />
            <TableHead text={"ACTIONS"} />
          </tr>
        </thead>
        <tbody>
          {paginatedPurchases.length === 0 ? (
            <tr>
              <td colSpan={8} style={{ textAlign: "center", padding: "20px" }}>
                No records found.
              </td>
            </tr>
          ) : (
            (() => {
              // Assign alternating colors per purchase
              const purchaseColorMap = {};
              let colorToggle = 0;
              paginatedPurchases.forEach((purchase) => {
                if (!(purchase._id in purchaseColorMap)) {
                  purchaseColorMap[purchase._id] = colorToggle;
                  colorToggle = 1 - colorToggle;
                }
              });

              return paginatedPurchases.flatMap((purchase) => {
                const rowColor =
                  purchaseColorMap[purchase._id] === 0 ? "#f0f4ff" : "#e6ffe6";

                return purchase.items.map((item, idx) => (
                  <tr
                    key={`${purchase._id}-${item.itemCode}-${idx}`}
                    style={{ backgroundColor: rowColor }}
                  >
                    {idx === 0 && (
                      <>
                        <td
                          style={{ ...cellStyle, verticalAlign: "middle" }}
                          rowSpan={purchase.items.length}
                        >
                          {purchase.supplierName}
                        </td>
                        <td
                          style={{ ...cellStyle, verticalAlign: "middle" }}
                          rowSpan={purchase.items.length}
                        >
                          {purchase.supplierPhone}
                        </td>
                      </>
                    )}
                    <td style={cellStyle}>{item.itemCode}</td>
                    <td style={cellStyle}>{item.name}</td>
                    <td style={cellStyle}>{item.quantity}</td>
                    <td style={cellStyle}>{item.price.toFixed(2)}</td>
                    <td style={cellStyle}>
                      {(item.price * item.quantity).toFixed(2)}
                    </td>
                    {idx === 0 && (
                      <td
                        style={{ ...cellStyle, verticalAlign: "middle" }}
                        rowSpan={purchase.items.length}
                      >
                        <button
                          onClick={() => handleDelete(purchase._id)}
                          style={{ padding: "6px 10px", cursor: "pointer" }}
                        >
                          Delete
                        </button>
                      </td>
                    )}
                  </tr>
                ));
              });
            })()
          )}
        </tbody>
      </table>

      {/* Pagination Controls */}
      <div
        style={{
          marginTop: "20px",
          display: "flex",
          gap: "10px",
          alignItems: "center",
        }}
      >
        <button
          onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
          disabled={currentPage === 1}
        >
          Previous
        </button>
        <span>
          Page {currentPage} of {totalPages || 1}
        </span>
        <button
          onClick={() =>
            setCurrentPage((prev) => Math.min(prev + 1, totalPages))
          }
          disabled={currentPage === totalPages || totalPages === 0}
        >
          Next
        </button>
      </div>
    </div>
  );
};

export default PurchaseRecords;
