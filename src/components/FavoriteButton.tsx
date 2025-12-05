import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Heart } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

interface FavoriteButtonProps {
  vehicleId: string;
  className?: string;
  size?: "sm" | "icon" | "default";
}

export const FavoriteButton = ({ vehicleId, className, size = "icon" }: FavoriteButtonProps) => {
  const [isFavorited, setIsFavorited] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [userId, setUserId] = useState<string | null>(null);

  useEffect(() => {
    const checkAuth = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      setUserId(session?.user?.id ?? null);
      
      if (session?.user?.id) {
        checkFavorite(session.user.id);
      }
    };

    checkAuth();

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUserId(session?.user?.id ?? null);
      if (session?.user?.id) {
        checkFavorite(session.user.id);
      } else {
        setIsFavorited(false);
      }
    });

    return () => subscription.unsubscribe();
  }, [vehicleId]);

  const checkFavorite = async (uid: string) => {
    const { data } = await supabase
      .from("user_favorites")
      .select("id")
      .eq("user_id", uid)
      .eq("vehicle_id", vehicleId)
      .maybeSingle();

    setIsFavorited(!!data);
  };

  const toggleFavorite = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    if (!userId) {
      toast.error("Faça login para favoritar veículos");
      return;
    }

    setIsLoading(true);

    try {
      if (isFavorited) {
        const { error } = await supabase
          .from("user_favorites")
          .delete()
          .eq("user_id", userId)
          .eq("vehicle_id", vehicleId);

        if (error) throw error;
        setIsFavorited(false);
        toast.success("Removido dos favoritos");
      } else {
        const { error } = await supabase
          .from("user_favorites")
          .insert({ user_id: userId, vehicle_id: vehicleId });

        if (error) throw error;
        setIsFavorited(true);
        toast.success("Adicionado aos favoritos");
      }
    } catch (error) {
      toast.error("Erro ao atualizar favorito");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Button
      variant="ghost"
      size={size}
      onClick={toggleFavorite}
      disabled={isLoading}
      className={cn(
        "rounded-full transition-all",
        isFavorited 
          ? "text-red-500 hover:text-red-600 bg-white/90 hover:bg-white" 
          : "text-muted-foreground hover:text-red-500 bg-white/90 hover:bg-white",
        className
      )}
    >
      <Heart className={cn("w-5 h-5", isFavorited && "fill-current")} />
    </Button>
  );
};
