
import React, { useState } from "react";
import {
  getUsageStatus,
  recordToolUsage,
} from "../utils/usageLimits";

function UUIDGenerator() {
  const [uuids, setUuids] = useState([]);
  const [count, setCount] = useState(5);
  const [copied, setCopied] = useState(false);
  const [message, setMessage] = useState("");
  const [usage, setUsage] = useState(() =>
    getUsageStatus("UUID Generator")
  );

  const generateUUID = () => {
    const number = Number(count);

    if (!Number.isInteger(number) || number < 1 || number > 100) {
      setMessage("Please enter a number between 1 and 100.");
      setUuids([]);
      return;
    }

    const currentUsage = getUsageStatus("UUID Generator");
    setUsage(currentUsage);

    if (!currentUsage.allowed) {
      setMessage(
        "Daily usage limit reached! Free plan allows 3 uses of this tool and 10 total tool uses per day."
      );
      setUuids([]);
      return;
    }

    try {
      if (!globalThis.crypto?.randomUUID) {
        throw new Error("UUID generation is not supported.");
      }

      const newUUIDs = Array.from({ length: number }, () =>
        crypto.randomUUID()
      );

      const recorded = recordToolUsage("UUID Generator");

      if (!recorded) {
        setUsage(getUsageStatus("UUID Generator"));
        setMessage("Daily usage limit reached. Please try again tomorrow.");
        setUuids([]);
        return;
      }

      setUuids(newUUIDs);
      setCopied(false);
      setMessage("UUIDs generated successfully!");
      setUsage(getUsageStatus("UUID Generator"));
    } catch {
      setUuids([]);
      setMessage("Unable to generate UUIDs. Please try again.");
    }
  };

  const copyUUIDs = async () => {
    if (uuids.length === 0) return;

    try {
      await navigator.clipboard.writeText(uuids.join("\n"));
      setCopied(true);
      setMessage("UUIDs copied successfully!");
    } catch {
      setCopied(false);
      setMessage("Unable to copy UUIDs.");
    }
  };

  const clearUUIDs = () => {
    setUuids([]);
    setCopied(false);
    setCount(5);
    setMessage("");
    setUsage(getUsageStatus("UUID Generator"));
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

      <p style={{
        color: "#6841ca",
        fontSize: "13px",
        fontWeight: "600",
        margin: "14px 0"
      }}>
        Today's remaining uses: {usage.totalRemaining} / 10 total
        {" | "}
        {usage.toolRemaining} / 3 for UUID Generator
      </p>

      <label>Number of UUIDs:</label>

      <input
        type="number"
        min="1"
        max="100"
        value={count}
        onChange={(e) => {
          setCount(e.target.value);
          setMessage("");
        }}
        style={{
          display: "block",
          width: "100%",
          padding: "12px",
          margin: "12px 0 20px",
          border: "1px solid #ddd",
          borderRadius: "8px",
          boxSizing: "border-box"
        }}
      />

      <button onClick={generateUUID}>
        Generate UUIDs
      </button>

      {message && (
        <p style={{
          marginTop: "15px",
          color: message.includes("successfully") ? "#16834a" : "#d14343",
          fontWeight: "600"
        }}>
          {message}
        </p>
      )}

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
