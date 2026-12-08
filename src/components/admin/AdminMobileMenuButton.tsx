"use client";

import { Menu } from "lucide-react";

export default function AdminMobileMenuButton() {
  function handleClick() {
    const sidebar = document.getElementById("admin-mobile-sidebar");
    const overlay = document.getElementById("admin-sidebar-overlay");
    if (!sidebar || !overlay) return;

    const isOpen = !sidebar.classList.contains("-translate-x-full");

    if (isOpen) {
      sidebar.classList.add("-translate-x-full");
      sidebar.classList.remove("translate-x-0");
      overlay.classList.add("hidden");
      return;
    }

    sidebar.classList.remove("-translate-x-full");
    sidebar.classList.add("translate-x-0");
    overlay.classList.remove("hidden");
  }

  return (
    <button
      onClick={handleClick}
      className="adm-btn-icon -ms-2 lg:hidden"
      aria-label="Apri menu admin"
    >
      <Menu className="size-5" strokeWidth={1.5} aria-hidden="true" />
    </button>
  );
}
