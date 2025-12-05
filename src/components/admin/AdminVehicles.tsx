import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Edit, Trash2, Calendar, Gauge, Search, Copy } from "lucide-react";
import { toast } from "sonner";
import { useState } from "react";
import { EditVehicleDialog } from "./EditVehicleDialog";
import { formatPrice, formatMileage } from "@/lib/vehicle-utils";

export const AdminVehicles = () => {
  const queryClient = useQueryClient();
  const [editingVehicle, setEditingVehicle] = useState<any>(null);
  const [searchId, setSearchId] = useState("");

  const { data: vehicles, isLoading } = useQuery({
    queryKey: ["admin-vehicles"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("vehicles")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) throw error;
      return data;
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("vehicles").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-vehicles"] });
      queryClient.invalidateQueries({ queryKey: ["vehicles"] });
      queryClient.invalidateQueries({ queryKey: ["featured-vehicles"] });
      toast.success("Veículo removido com sucesso");
    },
    onError: () => {
      toast.error("Erro ao remover veículo");
    },
  });

  const handleCopyId = (id: string) => {
    navigator.clipboard.writeText(id);
    toast.success("ID copiado para a área de transferência");
  };

  if (isLoading) {
    return <div className="text-center py-8">Carregando veículos...</div>;
  }

  const filteredVehicles = searchId.trim()
    ? vehicles?.filter((v) => v.id === searchId.trim())
    : vehicles;

  return (
    <>
      <div className="mb-6">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
          <Input
            type="text"
            placeholder="Buscar por ID do veículo..."
            value={searchId}
            onChange={(e) => setSearchId(e.target.value)}
            className="pl-10"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredVehicles?.map((vehicle) => (
          <Card key={vehicle.id} className="overflow-hidden">
            <div className="aspect-video relative">
              <img
                src={vehicle.image_urls[0] || "/placeholder.svg"}
                alt={`${vehicle.brand} ${vehicle.model}`}
                className="w-full h-full object-cover"
              />
              {vehicle.is_featured && (
                <Badge className="absolute top-2 right-2 bg-gradient-to-r from-primary to-accent">
                  Destaque
                </Badge>
              )}
            </div>
            <CardContent className="p-4 space-y-2">
              <div className="flex items-center justify-between gap-2 mb-2">
                <span className="text-xs text-muted-foreground truncate" title={vehicle.id}>
                  ID: {vehicle.id.slice(0, 8)}...
                </span>
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-6 w-6 p-0"
                  onClick={() => handleCopyId(vehicle.id)}
                >
                  <Copy className="w-3 h-3" />
                </Button>
              </div>
              <h3 className="font-bold text-lg">
                {vehicle.brand} {vehicle.model}
              </h3>
              <p className="text-xl font-bold text-primary">
                {formatPrice(vehicle.price)}
              </p>
              <div className="flex items-center gap-4 text-sm text-muted-foreground">
                <div className="flex items-center gap-1">
                  <Calendar className="w-4 h-4" />
                  <span>{vehicle.year}</span>
                </div>
                <div className="flex items-center gap-1">
                  <Gauge className="w-4 h-4" />
                  <span>{formatMileage(vehicle.mileage)} km</span>
                </div>
              </div>
            </CardContent>
            <CardFooter className="p-4 pt-0 flex gap-2">
              <Button
                variant="outline"
                className="flex-1"
                onClick={() => setEditingVehicle(vehicle)}
              >
                <Edit className="w-4 h-4 mr-2" />
                Editar
              </Button>
              <Button
                variant="outline"
                className="flex-1 text-destructive hover:text-destructive"
                onClick={() => {
                  if (confirm("Tem certeza que deseja remover este veículo?")) {
                    deleteMutation.mutate(vehicle.id);
                  }
                }}
              >
                <Trash2 className="w-4 h-4 mr-2" />
                Remover
              </Button>
            </CardFooter>
          </Card>
        ))}
      </div>

      {filteredVehicles && filteredVehicles.length === 0 && searchId.trim() && (
        <div className="col-span-full text-center py-12 bg-card border border-border rounded-lg">
          <p className="text-muted-foreground">Nenhum veículo encontrado com este ID</p>
        </div>
      )}

      {(!vehicles || vehicles.length === 0) && !searchId.trim() && (
        <div className="col-span-full text-center py-12 bg-card border border-border rounded-lg">
          <p className="text-muted-foreground">Nenhum veículo cadastrado</p>
        </div>
      )}

      {editingVehicle && (
        <EditVehicleDialog
          vehicle={editingVehicle}
          open={!!editingVehicle}
          onOpenChange={(open) => !open && setEditingVehicle(null)}
        />
      )}
    </>
  );
};
