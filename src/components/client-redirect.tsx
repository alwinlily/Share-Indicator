"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";

export default function ClientRedirect() {
  const router = useRouter();

  useEffect(() => {
    // Redirect signed-in users to dashboard
    const checkUser = async () => {
      try {
        const response = await fetch('/api/profiles');
        if (response.ok) {
          router.push('/dashboard');
        }
      } catch {
        // User not authenticated, continue showing home page
      }
    };

    checkUser();
  }, [router]);

  // This component doesn't render anything
  return null;
}