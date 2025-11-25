// app/providers.tsx
"use client";

import {
  FpjsProvider,
  FingerprintJSPro,
} from "@fingerprintjs/fingerprintjs-pro-react";

export function Providers({ children }) {
  return (
    <FpjsProvider
      loadOptions={{
        apiKey: process.env.NEXT_PUBLIC_FPJS_API_KEY,
        region: (process.env.NEXT_PUBLIC_FPJS_REGION) || "ap",
        endpoint: [FingerprintJSPro.defaultEndpoint],
        scriptUrlPattern: [FingerprintJSPro.defaultScriptUrlPattern],
      }}
    >
      {children}
    </FpjsProvider>
  );
}
