"use client";
import { useVisitorData } from "@fingerprintjs/fingerprintjs-pro-react";

export default function Home() {
  const { isLoading, error, data, getData } = useVisitorData(
    { extendedResult: true },
    { immediate: true }
  );


  const isBlocked =
    error &&
    (error.message.includes("RequestNotAllowed") ||
      error.message.includes("403") ||
      error.message.includes("network") ||
      error.message.toLowerCase().includes("not allowed"));

  return (
    <main style={{ padding: 30, fontFamily: "sans-serif" }}>
      <h1>Fingerprint Network Restricted Test</h1>

      <button
        onClick={() => getData({ ignoreCache: true })}
        style={{ padding: "8px 16px", marginBottom: 20 }}
      >
        Reload Visitor Data
      </button>

      {isLoading && <p>Loading visitor data…</p>}

      {isBlocked && (
        <p style={{ color: "red", fontWeight: "bold" }}>
           Your IP is not allowed by Fingerprint security rules.
        </p>
      )}

      {error && !isBlocked && (
        <p style={{ color: "red" }}>Error: {error.message}</p>
      )}

      {data && (
        <>
          <p>
            <strong>Visitor ID:</strong> {data.visitorId}
          </p>
          <p>
            <strong>Full Data:</strong>
          </p>
          <pre
            style={{
              background: "#111",
              color: "#0f0",
              padding: 15,
              borderRadius: 6,
              maxHeight: 400,
              overflow: "auto",
              fontSize: 12,
            }}
          >
            {JSON.stringify(data, null, 2)}
          </pre>
        </>
      )}
    </main>
  );
}
