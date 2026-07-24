import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import App from "./App";
import "./styles.css";
import { AuthProvider } from "./ims/AuthContext";
import { Toaster } from "sonner";

ReactDOM.createRoot(document.getElementById("app")).render(
  <React.StrictMode>
    <AuthProvider>
      <BrowserRouter>
        <>
          <App />
          <Toaster richColors closeButton position="top-center" duration={4500} />
        </>
      </BrowserRouter>
    </AuthProvider>
  </React.StrictMode>
);
