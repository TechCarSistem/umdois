import { useState, useEffect } from "react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { VehicleCard } from "@/components/VehicleCard";
import { ScrollToTop } from "@/components/ScrollToTop";
import { supabase } from "@/integrations/supabase/client";
import { useQuery } from "@tanstack/react-query";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Search, SlidersHorizontal } from "lucide-react";
import { useSearchParams } from "react-router-dom";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";

const Vehicles = () => {
  const [searchParams] = useSearchParams();
  const [searchTerm, setSearchTerm] = useState("");
  const [brandFilter, setBrandFilter] = useState("all");
  const [transmissionFilter, setTransmissionFilter] = useState("all");
  const [fuelFilter, setFuelFilter] = useState("all");
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [minYear, setMinYear] = useState("");
  const [maxYear, setMaxYear] = useState("");

  // Set brand filter from URL parameter on mount
  useEffect(() => {
    const brandParam = searchParams.get("brand");
    if (brandParam) {
      setBrandFilter(brandParam);
    }
  }, [searchParams]);

  // Fetch all vehicles
  const { data: vehicles, isLoading } = useQuery({
    queryKey: ["vehicles"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("vehicles")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) throw error;
      return data;
    },
  });

  // Filter vehicles
  const filteredVehicles = vehicles?.filter((vehicle) => {
    const matchesSearch =
      searchTerm === "" ||
      vehicle.brand.toLowerCase().includes(searchTerm.toLowerCase()) ||
      vehicle.model.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesBrand = brandFilter === "all" || vehicle.brand === brandFilter;
    const matchesTransmission =
      transmissionFilter === "all" || vehicle.transmission === transmissionFilter;
    const matchesFuel = fuelFilter === "all" || vehicle.fuel === fuelFilter;

    const matchesMinPrice = minPrice === "" || vehicle.price >= parseFloat(minPrice);
    const matchesMaxPrice = maxPrice === "" || vehicle.price <= parseFloat(maxPrice);

    const matchesMinYear = minYear === "" || vehicle.year >= parseInt(minYear);
    const matchesMaxYear = maxYear === "" || vehicle.year <= parseInt(maxYear);

    return (
      matchesSearch &&
      matchesBrand &&
      matchesTransmission &&
      matchesFuel &&
      matchesMinPrice &&
      matchesMaxPrice &&
      matchesMinYear &&
      matchesMaxYear
    );
  });

  // Get unique brands
  const brands = Array.from(new Set(vehicles?.map((v) => v.brand) || []));

  const clearFilters = () => {
    setSearchTerm("");
    setBrandFilter("all");
    setTransmissionFilter("all");
    setFuelFilter("all");
    setMinPrice("");
    setMaxPrice("");
    setMinYear("");
    setMaxYear("");
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />

      <main className="flex-grow pt-32 pb-20">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          {/* Page Header */}
          <div className="text-center mb-12 animate-fade-in">
            <h1 className="text-5xl font-bold mb-4 bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
              Nossos Veículos
            </h1>
            <p className="text-xl text-muted-foreground">
              Encontre o veículo perfeito para você
            </p>
          </div>

          {/* Filters */}
          <div className="bg-card border border-border rounded-lg mb-12 animate-fade-in">
            <Accordion type="single" collapsible className="w-full">
              <AccordionItem value="filters" className="border-none">
                <AccordionTrigger className="px-6 py-4 hover:no-underline">
                  <div className="flex items-center gap-2">
                    <SlidersHorizontal className="w-5 h-5 text-primary" />
                    <h2 className="text-xl font-semibold">Filtros</h2>
                  </div>
                </AccordionTrigger>
                <AccordionContent className="px-6 pb-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
                    {/* Search */}
                    <div className="relative">
                      <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                      <Input
                        placeholder="Buscar marca ou modelo..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="pl-10"
                      />
                    </div>

                    {/* Brand */}
                    <Select value={brandFilter} onValueChange={setBrandFilter}>
                      <SelectTrigger>
                        <SelectValue placeholder="Marca" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">Todas as Marcas</SelectItem>
                        {brands.map((brand) => (
                          <SelectItem key={brand} value={brand}>
                            {brand}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>

                    {/* Transmission */}
                    <Select value={transmissionFilter} onValueChange={setTransmissionFilter}>
                      <SelectTrigger>
                        <SelectValue placeholder="Câmbio" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">Todos</SelectItem>
                        <SelectItem value="manual">Manual</SelectItem>
                        <SelectItem value="automatic">Automático</SelectItem>
                        <SelectItem value="automated-manual">Automatizado</SelectItem>
                      </SelectContent>
                    </Select>

                    {/* Fuel */}
                    <Select value={fuelFilter} onValueChange={setFuelFilter}>
                      <SelectTrigger>
                        <SelectValue placeholder="Combustível" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">Todos</SelectItem>
                        <SelectItem value="gasoline">Gasolina</SelectItem>
                        <SelectItem value="diesel">Diesel</SelectItem>
                        <SelectItem value="flex">Flex</SelectItem>
                        <SelectItem value="electric">Elétrico</SelectItem>
                        <SelectItem value="hybrid">Híbrido</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                    {/* Price Range */}
                    <Input
                      type="number"
                      placeholder="Preço mínimo"
                      value={minPrice}
                      onChange={(e) => setMinPrice(e.target.value)}
                    />
                    <Input
                      type="number"
                      placeholder="Preço máximo"
                      value={maxPrice}
                      onChange={(e) => setMaxPrice(e.target.value)}
                    />

                    {/* Year Range */}
                    <Input
                      type="number"
                      placeholder="Ano mínimo"
                      value={minYear}
                      onChange={(e) => setMinYear(e.target.value)}
                    />
                    <Input
                      type="number"
                      placeholder="Ano máximo"
                      value={maxYear}
                      onChange={(e) => setMaxYear(e.target.value)}
                    />
                  </div>

                  <div className="mt-4 flex justify-end">
                    <Button variant="outline" onClick={clearFilters}>
                      Limpar Filtros
                    </Button>
                  </div>
                </AccordionContent>
              </AccordionItem>
            </Accordion>
          </div>

          {/* Results */}
          {isLoading ? (
            <div className="text-center py-20">
              <p className="text-muted-foreground">Carregando veículos...</p>
            </div>
          ) : filteredVehicles && filteredVehicles.length > 0 ? (
            <>
              <p className="text-muted-foreground mb-6">
                {filteredVehicles.length} veículo(s) encontrado(s)
              </p>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {filteredVehicles.map((vehicle, index) => (
                  <div key={vehicle.id} style={{ animationDelay: `${index * 0.05}s` }}>
                    <VehicleCard vehicle={vehicle} />
                  </div>
                ))}
              </div>
            </>
          ) : (
            <div className="text-center py-20 bg-card border border-border rounded-lg">
              <p className="text-xl text-muted-foreground">
                Nenhum veículo encontrado com os filtros selecionados
              </p>
              <Button className="mt-4" onClick={clearFilters}>
                Limpar Filtros
              </Button>
            </div>
          )}
        </div>
      </main>

      <Footer />
      <ScrollToTop />
    </div>
  );
};

export default Vehicles;
