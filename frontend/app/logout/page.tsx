"use client";

import { useEffect, useRef } from "react";
import { useAuthStore } from "@/lib/stores/auth-store";
import { useQueryClient } from "@tanstack/react-query";

export default function LogoutPage() {
  const { logout } = useAuthStore();
  const queryClient = useQueryClient();
  const hasLoggedOut = useRef(false);

  useEffect(() => {
    // Prevent multiple executions
    if (hasLoggedOut.current) return;
    hasLoggedOut.current = true;

    // Logout immediately - synchronous, no async operations
    try {
      logout();
      queryClient.clear();
    } catch (error) {
      console.error("Logout error:", error);
    }
    
    // Force redirect immediately - this is the most reliable way
    window.location.href = "/";
  }, [logout, queryClient]);

  return null;
}
