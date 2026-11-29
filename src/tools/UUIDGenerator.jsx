
import React, { useState } from "react";

function UUIDGenerator() {
  const [uuids, setUuids] = useState([]);
  const [count, setCount] = useState(5);
  const [copied, setCopied] = useState(false);

  const generateUUID = () => {
    const newUUIDs = Array.from({ length: Number(count) }, () =>
      crypto.randomUUID()
    );

    setUuids(newUUIDs);
    setCopied(false);
  };

  const copyUUIDs = async () => {
    if (uuids.length === 0) return;

    await navigator.clipboard.writeText(uuids.join("\n"));
    setCopied(true);
  };

  const clearUUIDs = () => {
    setUuids([]);
    setCopied(false);
    setCount(5);
  };

  return (
    <div style={{
      maxWidth: "750px",
      margin: "40px auto",
      padding: "30px",
      background: "#ffffff",
      borderRadius: "16px",
      boxShadow: "0 4px 20px rgba(0,0,0,0.08)"
    }}>
      <h1 style={{ color: "#5425c8" }}>UUID Generator</h1>

      <p>Generate unique UUIDs instantly and easily.</p>

      <label>Number of UUIDs:</label>

      <input
        type="number"
        min="1"
        max="100"
        value={count}
        onChange={(e) => setCount(e.target.value)}
        style={{
          display: "block",
          width: "100%",
          padding: "12px",
          margin: "12px 0 20px",
          border: "1px solid #ddd",
          borderRadius: "8px"
        }}
      />

      <button onClick={generateUUID}>
        Generate UUIDs
      </button>

      {uuids.length > 0 && (
        <>
          <div style={{
            marginTop: "20px",
            padding: "15px",
            background: "#f5f2ff",
            borderRadius: "10px",
            wordBreak: "break-all"
          }}>
            {uuids.map((uuid, index) => (
              <p key={uuid}>
                {index + 1}. {uuid}
              </p>
            ))}
          </div>

          <button onClick={copyUUIDs}>
            {copied ? "Copied!" : "Copy All"}
          </button>

          <button onClick={clearUUIDs}>
            Clear
          </button>
        </>
      )}
    </div>
  );
}

export default UUIDGenerator;
