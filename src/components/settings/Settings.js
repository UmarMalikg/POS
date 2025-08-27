import React, { useEffect, useState } from "react";
import "./settings.css";

const Settings = () => {
  const [name, setName] = useState("");
  const [logo, setLogo] = useState(null);
  const [preview, setPreview] = useState(null);
  const [existing, setExisting] = useState(null);

  useEffect(() => {
    fetch("http://localhost:3001/company")
      .then((res) => {
        if (!res.ok) throw new Error("No company found");
        return res.json();
      })
      .then((data) => {
        setExisting(data);
        setName(data.name || "");
        if (data.logo) {
          setPreview(`http://localhost:3001/${data.logo}`);
        }
      })
      .catch(() => {
        // No company exists yet or error occurred
      });
  }, []);

  const handleLogoChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setLogo(file);
      setPreview(URL.createObjectURL(file));
    }
  };

  const removeLogo = () => {
    setLogo(null);
    setPreview(null);
  };

  const handleSave = async () => {
    const formData = new FormData();
    formData.append("name", name);
    if (logo) formData.append("logo", logo);

    try {
      const res = await fetch("http://localhost:3001/company", {
        method: "POST",
        body: formData,
      });

      if (!res.ok) throw new Error("Save failed");

      const data = await res.json();
      setExisting(data);
      if (data.logo) {
        setPreview(`http://localhost:3001/${data.logo}`);
      }
      window.dispatchEvent(new Event("companyUpdated"));
    } catch (err) {
      alert("Error saving company info.");
    }
  };

  return (
    <div className="settings-container">
      <h2 className="settings-title">Company Settings</h2>

      <div className="settings-card">
        <div className="logo-section">
          <div className="logo-wrapper">
            {preview ? (
              <img src={preview} alt="Logo" className="logo-img" />
            ) : (
              <div className="logo-placeholder">No Logo</div>
            )}

            <div className="logo-hover">
              <label className="hover-btn">
                Update
                <input type="file" hidden onChange={handleLogoChange} />
              </label>
              {preview && (
                <button className="hover-btn" onClick={removeLogo}>
                  Remove
                </button>
              )}
            </div>
          </div>
        </div>

        <input
          type="text"
          className="name-input"
          placeholder="Company Name"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />

        <button className="save-btn" onClick={handleSave}>
          Save
        </button>
      </div>
    </div>
  );
};

export default Settings;
