import React, { useEffect, useMemo, useState } from "react";
import TableHead from "../common/TableHead";

const Sales = () => {
  const [sales, setSales] = useState([]);

  // Filters
  const [searchCustomerName, setSearchCustomerName] = useState("");
  const [searchCustomerPhone, setSearchCustomerPhone] = useState("");
  const [searchItemCode, setSearchItemCode] = useState("");
  const [searchItemName, setSearchItemName] = useState("");

  // Pagination
  const [pageSize, setPageSize] = useState(10);
  const [currentPage, setCurrentPage] = useState(1);

  useEffect(() => {
    fetch("http://localhost:3001/sales")
      .then((res) => res.json())
      .then((data) => setSales(data))
      .catch((err) => console.error("Failed to fetch sales:", err));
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

  // Filter sales on sale level
  const filteredSales = useMemo(() => {
    const nameFilter = searchCustomerName.toLowerCase();
    const phoneFilter = searchCustomerPhone.toLowerCase();
    const codeFilter = searchItemCode.toLowerCase();
    const itemNameFilter = searchItemName.toLowerCase();

    return sales.filter((sale) => {
      // Filter by customer name & phone
      const customerNameMatch = sale.customerName
        .toLowerCase()
        .includes(nameFilter);
      const customerPhoneMatch = sale.customerPhone
        .toLowerCase()
        .includes(phoneFilter);

      if (!customerNameMatch || !customerPhoneMatch) return false;

      // Filter by items - show sale if any item matches both code and name filters
      const anyItemMatches = sale.items.some((item) => {
        const codeMatches = item.itemCode.toLowerCase().includes(codeFilter);
        const nameMatches = item.name.toLowerCase().includes(itemNameFilter);
        return codeMatches && nameMatches;
      });

      return anyItemMatches;
    });
  }, [
    sales,
    searchCustomerName,
    searchCustomerPhone,
    searchItemCode,
    searchItemName,
  ]);

  // Pagination on filtered sales
  const totalPages = Math.ceil(filteredSales.length / pageSize);
  const paginatedSales = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filteredSales.slice(start, start + pageSize);
  }, [filteredSales, currentPage, pageSize]);

  const handleDelete = async (saleId) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this sale?"
    );
    if (!confirmed) return;

    try {
      const res = await fetch(`http://localhost:3001/sales/${saleId}`, {
        method: "DELETE",
      });

      if (!res.ok) throw new Error("Failed to delete sale.");

      // Remove the deleted sale from the state
      setSales((prev) => prev.filter((s) => s._id !== saleId));
    } catch (error) {
      console.error("Error deleting sale:", error);
      alert("Could not delete the sale. See console for details.");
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
          placeholder="Search Customer Name"
          value={searchCustomerName}
          onChange={(e) => setSearchCustomerName(e.target.value)}
          style={{ padding: "8px", width: "180px" }}
        />
        <input
          type="text"
          placeholder="Search Customer Phone"
          value={searchCustomerPhone}
          onChange={(e) => setSearchCustomerPhone(e.target.value)}
          style={{ padding: "8px", width: "180px" }}
        />
        <input
          type="text"
          placeholder="Search Item Code"
          value={searchItemCode}
          onChange={(e) => setSearchItemCode(e.target.value)}
          style={{ padding: "8px", width: "180px" }}
        />
        <input
          type="text"
          placeholder="Search Item Name"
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
            <TableHead text={"CLIENT NAME"} />
            <TableHead text={"CLIENT PHONE#"} />
            <TableHead text={"ITEM CODE"} />
            <TableHead text={"NAME"} />
            <TableHead text={"QUANTITY"} />
            <TableHead text={"UNIT PRICE"} />
            <TableHead text={"TOTAL PRICE"} />
            <TableHead text={"ACTIONS"} />
          </tr>
        </thead>
        <tbody>
          {paginatedSales.length === 0 ? (
            <tr>
              <td colSpan={8} style={{ textAlign: "center", padding: "20px" }}>
                No sales found.
              </td>
            </tr>
          ) : (
            (() => {
              // Alternate colors for sales rows
              const parentIdColorMap = {};
              let colorToggle = 0;
              paginatedSales.forEach((sale) => {
                if (!(sale._id in parentIdColorMap)) {
                  parentIdColorMap[sale._id] = colorToggle;
                  colorToggle = 1 - colorToggle; // alternate between 0 and 1
                }
              });

              return paginatedSales.flatMap((sale) => {
                const rowColor =
                  parentIdColorMap[sale._id] === 0 ? "#f0f4ff" : "#e6ffe6";

                return sale.items.map((item, idx) => (
                  <tr
                    key={`${sale._id}-${item.itemCode}-${idx}`}
                    style={{ backgroundColor: rowColor }}
                  >
                    {idx === 0 && (
                      <>
                        <td
                          style={{ ...cellStyle, verticalAlign: "middle" }}
                          rowSpan={sale.items.length}
                        >
                          {sale.customerName}
                        </td>
                        <td
                          style={{ ...cellStyle, verticalAlign: "middle" }}
                          rowSpan={sale.items.length}
                        >
                          {sale.customerPhone}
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
                        rowSpan={sale.items.length}
                      >
                        <button
                          onClick={() => handleDelete(sale._id)}
                          style={{ padding: "6px 10px" }}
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

export default Sales;
