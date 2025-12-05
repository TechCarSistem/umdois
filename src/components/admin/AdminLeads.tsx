import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Mail, Phone, Calendar, Car, Trash2, MessageCircle } from "lucide-react";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import { toast } from "sonner";

export const AdminLeads = () => {
  const queryClient = useQueryClient();

  const { data: leads, isLoading } = useQuery({
    queryKey: ["admin-leads"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("contact_leads")
        .select(`
          *,
          vehicles (
            brand,
            model,
            year
          )
        `)
        .order("created_at", { ascending: false });

      if (error) throw error;
      return data;
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("contact_leads").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-leads"] });
      toast.success("Proposta removida com sucesso");
    },
    onError: () => {
      toast.error("Erro ao remover proposta");
    },
  });

  const toggleContactedMutation = useMutation({
    mutationFn: async ({ id, contacted }: { id: string; contacted: boolean }) => {
      const { error } = await supabase
        .from("contact_leads")
        .update({ contacted })
        .eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-leads"] });
    },
    onError: () => {
      toast.error("Erro ao atualizar status");
    },
  });

  const handleDelete = (id: string) => {
    if (confirm("Tem certeza que deseja excluir esta proposta?")) {
      deleteMutation.mutate(id);
    }
  };

  const handleWhatsApp = (phone: string, vehicleInfo?: string) => {
    const cleanPhone = phone.replace(/\D/g, "");
    const message = vehicleInfo
      ? `Olá! Recebi sua proposta referente ao veículo ${vehicleInfo}. Podemos conversar?`
      : "Olá! Recebi sua proposta referente ao veículo. Podemos conversar?";
    const url = `https://wa.me/${cleanPhone}?text=${encodeURIComponent(message)}`;
    window.open(url, "_blank");
  };

  if (isLoading) {
    return <div className="text-center py-8">Carregando propostas...</div>;
  }

  return (
    <div className="space-y-4">
      {leads?.map((lead) => {
        const vehicleInfo = lead.vehicles
          ? `${lead.vehicles.brand} ${lead.vehicles.model} ${lead.vehicles.year}`
          : undefined;

        return (
          <Card key={lead.id} className={lead.contacted ? "opacity-60" : ""}>
            <CardHeader className="pb-3">
              <div className="flex items-start justify-between">
                <div>
                  <CardTitle className="text-lg">{lead.name}</CardTitle>
                  <div className="flex items-center gap-2 mt-1 text-sm text-muted-foreground">
                    <Calendar className="w-4 h-4" />
                    <span>
                      {format(new Date(lead.created_at), "dd/MM/yyyy 'às' HH:mm", {
                        locale: ptBR,
                      })}
                    </span>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  {lead.contacted && (
                    <Badge variant="secondary">Contatado</Badge>
                  )}
                  {lead.vehicle_id && (
                    <Badge variant="outline" className="flex items-center gap-1">
                      <Car className="w-3 h-3" />
                      Proposta
                    </Badge>
                  )}
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-3">
              {lead.vehicles && (
                <div className="flex items-center gap-2 p-3 bg-secondary rounded-lg">
                  <Car className="w-4 h-4 text-primary" />
                  <span className="font-medium">
                    {lead.vehicles.brand} {lead.vehicles.model} {lead.vehicles.year}
                  </span>
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div className="flex items-center gap-2 text-sm">
                  <Mail className="w-4 h-4 text-primary" />
                  <span>{lead.email}</span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <Phone className="w-4 h-4 text-primary" />
                  <span>{lead.phone}</span>
                </div>
              </div>

              {lead.message && (
                <div className="p-3 bg-secondary rounded-lg">
                  <p className="text-sm text-muted-foreground font-medium mb-1">
                    Mensagem:
                  </p>
                  <p className="text-sm">{lead.message}</p>
                </div>
              )}

              <div className="flex flex-wrap gap-2 pt-2 border-t border-border">
                <div className="flex items-center gap-2">
                  <Checkbox
                    id={`contacted-${lead.id}`}
                    checked={lead.contacted}
                    onCheckedChange={(checked) =>
                      toggleContactedMutation.mutate({
                        id: lead.id,
                        contacted: checked as boolean,
                      })
                    }
                  />
                  <label
                    htmlFor={`contacted-${lead.id}`}
                    className="text-sm font-medium cursor-pointer"
                  >
                    Cliente já foi chamado
                  </label>
                </div>

                <div className="flex-1" />

                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleWhatsApp(lead.phone, vehicleInfo)}
                  className="text-green-600 hover:text-green-700"
                >
                  <MessageCircle className="w-4 h-4 mr-2" />
                  WhatsApp
                </Button>

                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleDelete(lead.id)}
                  className="text-destructive hover:text-destructive"
                >
                  <Trash2 className="w-4 h-4 mr-2" />
                  Remover
                </Button>
              </div>
            </CardContent>
          </Card>
        );
      })}

      {(!leads || leads.length === 0) && (
        <div className="text-center py-12 bg-card border border-border rounded-lg">
          <p className="text-muted-foreground">Nenhuma proposta recebida</p>
        </div>
      )}
    </div>
  );
};
