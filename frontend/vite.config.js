import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  plugins: [tailwindcss(), react()],
  optimizeDeps: {
    include: [
      "react",
      "react-dom",
      "react-dom/client",
      "react-router-dom",
      "sonner",
      "lucide-react",
      "zustand",
    ],
    // Bibliothèques lourdes : chargées seulement si la page les importe
    exclude: ["three", "@react-three/fiber", "@react-three/drei", "jspdf"],
  },
  server: {
    warmup: {
      clientFiles: [
        "./src/main.jsx",
        "./src/App.jsx",
        "./src/components/Layout.jsx",
        "./src/pages/public/home/HomePage.jsx",
        "./src/pages/public/politiques/domaines/DomainDashboardPage.jsx",
      ],
    },
  },
  build: {
    sourcemap: false,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes("node_modules/three") || id.includes("@react-three")) return "three";
          if (id.includes("node_modules/jspdf")) return "pdf";
          if (id.includes("node_modules/framer-motion")) return "motion";
          if (id.includes("node_modules/socket.io-client")) return "socket";
          if (id.includes("node_modules/react") || id.includes("node_modules/react-dom")) return "react-vendor";
        },
      },
    },
  },
});
