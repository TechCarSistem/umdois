import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import type { User } from "@supabase/supabase-js";

interface AuthState {
  user: User | null;
  userId: string | null;
  isAdmin: boolean;
  isLoading: boolean;
}

/**
 * Custom hook for authentication state management
 * Handles user session, admin role checking, and auth state changes
 */
export const useAuth = () => {
  const [authState, setAuthState] = useState<AuthState>({
    user: null,
    userId: null,
    isAdmin: false,
    isLoading: true,
  });

  const checkAdminRole = async (userId: string): Promise<boolean> => {
    const { data } = await supabase
      .from("user_roles")
      .select("role")
      .eq("user_id", userId)
      .eq("role", "admin")
      .single();
    return !!data;
  };

  useEffect(() => {
    let mounted = true;

    const initAuth = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      
      if (!mounted) return;

      if (session?.user) {
        const isAdmin = await checkAdminRole(session.user.id);
        if (mounted) {
          setAuthState({
            user: session.user,
            userId: session.user.id,
            isAdmin,
            isLoading: false,
          });
        }
      } else {
        setAuthState({
          user: null,
          userId: null,
          isAdmin: false,
          isLoading: false,
        });
      }
    };

    initAuth();

    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (_event, session) => {
        if (!mounted) return;

        if (session?.user) {
          // Use setTimeout to avoid potential race conditions
          setTimeout(async () => {
            const isAdmin = await checkAdminRole(session.user.id);
            if (mounted) {
              setAuthState({
                user: session.user,
                userId: session.user.id,
                isAdmin,
                isLoading: false,
              });
            }
          }, 0);
        } else {
          setAuthState({
            user: null,
            userId: null,
            isAdmin: false,
            isLoading: false,
          });
        }
      }
    );

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, []);

  return authState;
};
