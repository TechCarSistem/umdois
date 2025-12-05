import { useEffect, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { supabase } from "@/integrations/supabase/client";
import { useQuery } from "@tanstack/react-query";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Heart, MessageSquare, Calendar, Fuel, Gauge, Settings, Trash2 } from "lucide-react";
import { toast } from "sonner";

const MyAccount = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const checkAuth = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) {
        navigate("/auth");
        return;
      }
      setUser(session.user);
      setLoading(false);
    };

    checkAuth();

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!session) {
        navigate("/auth");
      } else {
        setUser(session.user);
      }
    });

    return () => subscription.unsubscribe();
  }, [navigate]);

  // Fetch user favorites with vehicle details
  const { data: favorites, refetch: refetchFavorites } = useQuery({
    queryKey: ["user-favorites", user?.id],
    queryFn: async () => {
      if (!user?.id) return [];
      const { data, error } = await supabase
        .from("user_favorites")
        .select(`
          id,
          vehicle_id,
          created_at,
          vehicles (
            id,
            brand,
            model,
            year,
            price,
            mileage,
            transmission,
            fuel,
            image_urls
          )
        `)
        .eq("user_id", user.id)
        .order("created_at", { ascending: false });

      if (error) throw error;
      return data;
    },
    enabled: !!user?.id,
  });

  // Fetch user proposals
  const { data: proposals } = useQuery({
    queryKey: ["user-proposals", user?.id],
    queryFn: async () => {
      if (!user?.id) return [];
      const { data, error } = await supabase
        .from("contact_leads")
        .select(`
          id,
          name,
          email,
          phone,
          message,
          created_at,
          contacted,
          vehicle_id,
          vehicles (
            id,
            brand,
            model,
            year,
            price,
            image_urls
          )
        `)
        .eq("user_id", user.id)
        .order("created_at", { ascending: false });

      if (error) throw error;
      return data;
    },
    enabled: !!user?.id,
  });

  const removeFavorite = async (favoriteId: string) => {
    const { error } = await supabase
      .from("user_favorites")
      .delete()
      .eq("id", favoriteId);

    if (error) {
      toast.error("Erro ao remover favorito");
    } else {
      toast.success("Favorito removido");
      refetchFavorites();
    }
  };

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat("pt-BR", {
      style: "currency",
      currency: "BRL",
    }).format(price);
  };

  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString("pt-BR");
  };

  const getTransmissionLabel = (transmission: string) => {
    const labels: Record<string, string> = {
      manual: "Manual",
      automatic: "Automático",
      "automated-manual": "Automatizado",
    };
    return labels[transmission] || transmission;
  };

  const getFuelLabel = (fuel: string) => {
    const labels: Record<string, string> = {
      gasoline: "Gasolina",
      diesel: "Diesel",
      flex: "Flex",
      electric: "Elétrico",
      hybrid: "Híbrido",
    };
    return labels[fuel] || fuel;
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-muted-foreground">Carregando...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />

      <main className="flex-grow pt-32 pb-20">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12 animate-fade-in">
            <h1 className="text-4xl font-bold mb-4 bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
              Minha Conta
            </h1>
            <p className="text-muted-foreground">{user?.email}</p>
          </div>

          <Tabs defaultValue="favorites" className="w-full">
            <TabsList className="grid w-full max-w-md mx-auto grid-cols-2 mb-8">
              <TabsTrigger value="favorites" className="flex items-center gap-2">
                <Heart className="w-4 h-4" />
                Favoritos ({favorites?.length || 0})
              </TabsTrigger>
              <TabsTrigger value="proposals" className="flex items-center gap-2">
                <MessageSquare className="w-4 h-4" />
                Propostas ({proposals?.length || 0})
              </TabsTrigger>
            </TabsList>

            <TabsContent value="favorites">
              {favorites && favorites.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {favorites.map((favorite: any) => (
                    <Card key={favorite.id} className="overflow-hidden bg-card border-border animate-fade-in">
                      <div className="relative aspect-video overflow-hidden bg-muted">
                        <img
                          src={favorite.vehicles?.image_urls?.[0] || "/placeholder.svg"}
                          alt={`${favorite.vehicles?.brand} ${favorite.vehicles?.model}`}
                          className="w-full h-full object-cover"
                        />
                        <Button
                          variant="destructive"
                          size="icon"
                          className="absolute top-2 right-2"
                          onClick={() => removeFavorite(favorite.id)}
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                      <CardContent className="p-4">
                        <h3 className="font-bold text-lg mb-1">
                          {favorite.vehicles?.brand} {favorite.vehicles?.model}
                        </h3>
                        <p className="text-primary font-bold text-xl mb-3">
                          {formatPrice(favorite.vehicles?.price || 0)}
                        </p>
                        <div className="grid grid-cols-2 gap-2 text-sm text-muted-foreground mb-4">
                          <div className="flex items-center gap-1">
                            <Calendar className="w-3 h-3" />
                            {favorite.vehicles?.year}
                          </div>
                          <div className="flex items-center gap-1">
                            <Gauge className="w-3 h-3" />
                            {new Intl.NumberFormat("pt-BR").format(favorite.vehicles?.mileage || 0)} km
                          </div>
                          <div className="flex items-center gap-1">
                            <Settings className="w-3 h-3" />
                            {getTransmissionLabel(favorite.vehicles?.transmission || "")}
                          </div>
                          <div className="flex items-center gap-1">
                            <Fuel className="w-3 h-3" />
                            {getFuelLabel(favorite.vehicles?.fuel || "")}
                          </div>
                        </div>
                        <Link to={`/vehicle/${favorite.vehicles?.id}`}>
                          <Button className="w-full bg-gradient-to-r from-primary to-accent">
                            Ver Detalhes
                          </Button>
                        </Link>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              ) : (
                <div className="text-center py-12">
                  <Heart className="w-16 h-16 mx-auto text-muted-foreground/30 mb-4" />
                  <p className="text-muted-foreground mb-4">Você ainda não tem veículos favoritos</p>
                  <Link to="/vehicles">
                    <Button className="bg-gradient-to-r from-primary to-accent">
                      Explorar Veículos
                    </Button>
                  </Link>
                </div>
              )}
            </TabsContent>

            <TabsContent value="proposals">
              {proposals && proposals.length > 0 ? (
                <div className="space-y-4">
                  {proposals.map((proposal: any) => (
                    <Card key={proposal.id} className="overflow-hidden bg-card border-border animate-fade-in">
                      <CardContent className="p-4">
                        <div className="flex flex-col md:flex-row gap-4">
                          {proposal.vehicles && (
                            <div className="w-full md:w-48 aspect-video rounded-lg overflow-hidden bg-muted flex-shrink-0">
                              <img
                                src={proposal.vehicles?.image_urls?.[0] || "/placeholder.svg"}
                                alt={`${proposal.vehicles?.brand} ${proposal.vehicles?.model}`}
                                className="w-full h-full object-cover"
                              />
                            </div>
                          )}
                          <div className="flex-grow">
                            <div className="flex items-start justify-between mb-2">
                              <div>
                                {proposal.vehicles ? (
                                  <Link to={`/vehicle/${proposal.vehicles.id}`}>
                                    <h3 className="font-bold text-lg hover:text-primary transition-colors">
                                      {proposal.vehicles.brand} {proposal.vehicles.model}
                                    </h3>
                                  </Link>
                                ) : (
                                  <h3 className="font-bold text-lg">Mensagem de Contato</h3>
                                )}
                                {proposal.vehicles && (
                                  <p className="text-primary font-bold">
                                    {formatPrice(proposal.vehicles.price)}
                                  </p>
                                )}
                              </div>
                              <Badge variant={proposal.contacted ? "default" : "secondary"}>
                                {proposal.contacted ? "Respondido" : "Aguardando"}
                              </Badge>
                            </div>
                            {proposal.message && (
                              <p className="text-muted-foreground text-sm mb-2 line-clamp-2">
                                {proposal.message}
                              </p>
                            )}
                            <p className="text-xs text-muted-foreground">
                              Enviado em {formatDate(proposal.created_at)}
                            </p>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              ) : (
                <div className="text-center py-12">
                  <MessageSquare className="w-16 h-16 mx-auto text-muted-foreground/30 mb-4" />
                  <p className="text-muted-foreground mb-4">Você ainda não enviou propostas</p>
                  <Link to="/vehicles">
                    <Button className="bg-gradient-to-r from-primary to-accent">
                      Ver Veículos Disponíveis
                    </Button>
                  </Link>
                </div>
              )}
            </TabsContent>
          </Tabs>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default MyAccount;
