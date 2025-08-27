import { useState, useEffect } from "react";
import TableHead from "../common/TableHead";

const Items = () => {
  const [items, setItems] = useState([]);
  const [filteredItems, setFilteredItems] = useState([]);
  const [searchName, setSearchName] = useState("");
  const [searchCode, setSearchCode] = useState("");
  const [pageSize, setPageSize] = useState(10);
  const [currentPage, setCurrentPage] = useState(1);

  const [isPopupOpen, setIsPopupOpen] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [itemCode, setItemCode] = useState(null);

  const [newItem, setNewItem] = useState({
    itemCode: "",
    name: "",
    price: "",
  });

  const getItems = async () => {
    try {
      const response = await fetch("http://localhost:3001/items");
      if (!response.ok) throw new Error("Failed to fetch items");

      let data = await response.json();
      data.sort((a, b) => new Date(b.createdOn) - new Date(a.createdOn));
      setItems(data);
    } catch (error) {
      console.error("Error fetching items:", error);
    }
  };

  useEffect(() => {
    getItems();
  }, []);

  useEffect(() => {
    const filtered = items.filter((item) => {
      const nameMatch = item.name
        .toLowerCase()
        .includes(searchName.toLowerCase());
      const codeMatch = item.itemCode
        .toLowerCase()
        .includes(searchCode.toLowerCase());
      return nameMatch && codeMatch;
    });

    setFilteredItems(filtered);
    setCurrentPage(1);
  }, [items, searchName, searchCode]);

  const paginatedItems = filteredItems.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  );

  const totalPages = Math.ceil(filteredItems.length / pageSize);

  const resetForm = () => {
    setNewItem({ itemCode: "", name: "", price: "" });
    setIsEditMode(false);
    setItemCode(null);
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();

    const payload = {
      ...newItem,
      price: parseFloat(newItem.price),
      createdOn: new Date().toISOString(),
    };

    try {
      const url = isEditMode
        ? `http://localhost:3001/items/${itemCode}`
        : "http://localhost:3001/items";

      const method = isEditMode ? "PUT" : "POST";

      const response = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!response.ok) throw new Error("Failed to submit item");

      await getItems();

      setIsPopupOpen(false);
      resetForm();
    } catch (error) {
      console.error("Error submitting item:", error);
    }
  };

  const handleEdit = (item) => {
    setNewItem({
      itemCode: item.itemCode,
      name: item.name,
      price: item.price,
    });
    setItemCode(item.itemCode); // assumes each item has an 'id'
    setIsEditMode(true);
    setIsPopupOpen(true);
  };

  const handleDelete = async (code) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this item?"
    );
    if (!confirmDelete) return;

    try {
      const response = await fetch(`http://localhost:3001/items/${code}`, {
        method: "DELETE",
      });

      if (!response.ok) {
        throw new Error("Failed to delete item");
      }

      await getItems(); // Refresh the item list
    } catch (error) {
      console.error("Error deleting item:", error);
    }
  };

  return (
    <div>
      {/* Filters */}
      <div style={{ marginBottom: "20px", display: "flex", gap: "20px" }}>
        <input
          type="text"
          placeholder="Search by Name"
          value={searchName}
          onChange={(e) => setSearchName(e.target.value)}
          style={{ padding: "8px", width: "200px" }}
        />
        <input
          type="text"
          placeholder="Search by Item Code"
          value={searchCode}
          onChange={(e) => setSearchCode(e.target.value)}
          style={{ padding: "8px", width: "200px" }}
        />
        <select
          value={pageSize}
          onChange={(e) => setPageSize(Number(e.target.value))}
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
        <thead
          style={{
            backgroundColor: "#123A87",
            color: "white",
            textAlign: "left",
          }}
        >
          <tr>
            <TableHead text={"ITEM CODE"} />
            <TableHead text={"NAME"} />
            <TableHead text={"REMAINING"} />
            <TableHead text={"UNIT PRICE"} />
            <TableHead text={"ACTIONS"} />
          </tr>
        </thead>
        <tbody>
          {paginatedItems.length === 0 ? (
            <tr>
              <td colSpan={5} style={{ textAlign: "center", padding: "20px" }}>
                No items found.
              </td>
            </tr>
          ) : (
            paginatedItems.map((item, index) => (
              <tr key={index} style={{ borderBottom: "2px solid #ddd" }}>
                <td style={{ padding: "10px", fontWeight: "600" }}>
                  {item.itemCode}
                </td>
                <td>{item.name}</td>
                <td>{item.quantity ?? 0}</td>
                <td>{item.price}</td>
                <td>
                  <span
                    onClick={() => handleEdit(item)}
                    style={{
                      cursor: "pointer",
                      color: "#123A87",
                      marginRight: "10px",
                    }}
                  >
                    edit
                  </span>
                  <span
                    onClick={() => handleDelete(item.itemCode)}
                    style={{ color: "red", cursor: "pointer" }}
                  >
                    delete
                  </span>
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>

      {/* Pagination */}
      <div
        style={{
          marginTop: "20px",
          display: "flex",
          gap: "10px",
          alignItems: "center",
        }}
      >
        <button
          onClick={() => setCurrentPage((p) => Math.max(p - 1, 1))}
          disabled={currentPage === 1}
        >
          Previous
        </button>
        <span>
          Page {currentPage} of {totalPages}
        </span>
        <button
          onClick={() => setCurrentPage((p) => Math.min(p + 1, totalPages))}
          disabled={currentPage === totalPages}
        >
          Next
        </button>
      </div>

      {/* Add Button */}
      <div style={{ position: "fixed", bottom: "20px", right: "20px" }}>
        <button
          onClick={() => {
            resetForm();
            setIsPopupOpen(true);
          }}
          style={{
            backgroundColor: "#123A87",
            borderRadius: "50%",
            fontWeight: "bold",
            fontSize: "30px",
            height: "50px",
            width: "50px",
            border: "none",
            color: "white",
            cursor: "pointer",
          }}
        >
          +
        </button>
      </div>

      {/* Popup Form */}
      {isPopupOpen && (
        <div
          style={{
            position: "fixed",
            top: "0",
            left: "0",
            right: "0",
            bottom: "0",
            backgroundColor: "rgba(0, 0, 0, 0.3)",
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            zIndex: 999,
          }}
          onClick={() => {
            setIsPopupOpen(false);
            resetForm();
          }}
        >
          <div
            style={{
              backgroundColor: "#fff",
              padding: "20px",
              borderRadius: "8px",
              width: "300px",
              boxShadow: "0px 4px 12px rgba(0,0,0,0.2)",
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <h3 style={{ marginBottom: "20px", color: "#123A87" }}>
              {isEditMode ? "Update Item" : "Add New Item"}
            </h3>
            <form
              onSubmit={handleFormSubmit}
              style={{ display: "flex", flexDirection: "column", gap: "10px" }}
            >
              <input
                type="text"
                placeholder="Item Code"
                value={newItem.itemCode}
                onChange={(e) =>
                  setNewItem({ ...newItem, itemCode: e.target.value })
                }
                required
                style={{ padding: "8px" }}
              />
              <input
                type="text"
                placeholder="Name"
                value={newItem.name}
                onChange={(e) =>
                  setNewItem({ ...newItem, name: e.target.value })
                }
                required
                style={{ padding: "8px" }}
              />
              <input
                type="number"
                placeholder="Unit Price"
                value={newItem.price}
                onChange={(e) =>
                  setNewItem({ ...newItem, price: e.target.value })
                }
                required
                style={{ padding: "8px" }}
              />
              <div
                style={{
                  display: "flex",
                  justifyContent: "flex-end",
                  gap: "10px",
                }}
              >
                <button
                  type="button"
                  onClick={() => {
                    setIsPopupOpen(false);
                    resetForm();
                  }}
                  style={{
                    backgroundColor: "#ccc",
                    padding: "8px 12px",
                    border: "none",
                    borderRadius: "4px",
                    cursor: "pointer",
                  }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  style={{
                    backgroundColor: "#123A87",
                    color: "white",
                    padding: "8px 12px",
                    border: "none",
                    borderRadius: "4px",
                    cursor: "pointer",
                  }}
                >
                  {isEditMode ? "Update" : "Add"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Items;
