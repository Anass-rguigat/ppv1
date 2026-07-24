import { useEffect } from "react";
import { Outlet, useLocation } from "react-router-dom";
import Navbar from "./Navbar";
import Footer from "./Footer";

export default function Layout() {
  const { pathname } = useLocation();
  /** IMS métier : shell plein écran (sidebar interne), sans navbar/footer du portail public */
  const isImsAppShell =
    pathname.startsWith("/ims") &&
    pathname !== "/ims/login";
  const hideNavbar = isImsAppShell;
  const hideFooter =
    pathname.startsWith("/politiques/domaines") ||
    pathname.startsWith("/politiques/ministeres") ||
    isImsAppShell;

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: "auto" });
  }, [pathname]);

  return (
    <div className="layout-root">
      {!hideNavbar && <Navbar />}
      <main className={`page layout-main ${hideNavbar ? "page-no-navbar" : ""}`}>
        <Outlet />
      </main>
      {!hideFooter && <Footer />}
    </div>
  );
}
