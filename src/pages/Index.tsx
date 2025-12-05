import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { VehicleCard } from "@/components/VehicleCard";
import { ScrollToTop } from "@/components/ScrollToTop";
import { CarouselDots } from "@/components/CarouselDots";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { ArrowRight, Shield, Star, ThumbsUp, Quote } from "lucide-react";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel";
import Autoplay from "embla-carousel-autoplay";
import { useCarousel } from "@/hooks/useCarousel";
import { BRAND_LOGOS, FEATURES, TESTIMONIALS } from "@/lib/constants";

// Icon mapping for features
const FEATURE_ICONS = {
  shield: Shield,
  star: Star,
  thumbsUp: ThumbsUp,
};

const Index = () => {
  const featuresCarousel = useCarousel();
  const testimonialsCarousel = useCarousel();
  const brandsCarousel = useCarousel();
  const featuredCarousel = useCarousel();

  // Fetch featured vehicles (up to 6)
  const { data: featuredVehicles } = useQuery({
    queryKey: ["featured-vehicles"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("vehicles")
        .select("*")
        .eq("is_featured", true)
        .limit(6);

      if (error) throw error;
      return data;
    },
  });

  // Fetch all vehicles to get unique brands
  const { data: allVehicles } = useQuery({
    queryKey: ["all-vehicles-brands"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("vehicles")
        .select("brand");

      if (error) throw error;
      return data;
    },
  });

  // Get unique brands
  const uniqueBrands = Array.from(new Set(allVehicles?.map((v) => v.brand) || [])).sort();

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />

      {/* Hero Section */}
      <section className="relative pt-32 pb-20 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-background via-secondary to-background opacity-50"></div>
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="max-w-3xl mx-auto text-center animate-fade-in">
            <h1 className="text-5xl sm:text-xl lg:text-7xl font-bold mb-6 bg-gradient-to-r from-primary via-accent to-primary bg-clip-text text-transparent leading-tight">
              D-CAR VEICULOS <br /> Transformando vidas
            </h1>
            <p className="text-xl text-muted-foreground mb-8 leading-relaxed">
              Há mais de 10 anos garantindo qualidade e as melhores condições do mercado !
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link to="/vehicles">
                <Button size="lg" className="bg-gradient-to-r from-primary to-accent hover:shadow-[var(--shadow-gold)] transition-all duration-300 text-lg px-8">
                  Ver Todos os Veículos
                  <ArrowRight className="ml-2 w-5 h-5" />
                </Button>
              </Link>
              <Link to="/contact">
                <Button size="lg" variant="outline" className="border-primary text-lg px-8">
                  Fale Conosco
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-16 bg-secondary">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12 animate-fade-in">
            <h2 className="text-3xl font-bold mb-4">Por Que Escolher-nos</h2>
          </div>
          <Carousel
            opts={{ align: "start", loop: true }}
            plugins={[
              Autoplay({
                delay: 3000,
                stopOnInteraction: false,
                stopOnMouseEnter: false,
              }),
            ]}
            setApi={featuresCarousel.setApi}
            className="w-full max-w-5xl mx-auto"
          >
            <CarouselContent>
              {FEATURES.map((feature) => {
                const Icon = FEATURE_ICONS[feature.icon];
                return (
                  <CarouselItem key={feature.title} className="md:basis-1/2 lg:basis-1/3">
                    <div className="text-center p-6 rounded-lg bg-card border border-border h-full">
                      <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center">
                        <Icon className="w-8 h-8 text-primary-foreground" />
                      </div>
                      <h3 className="text-xl font-bold mb-2">{feature.title}</h3>
                      <p className="text-muted-foreground">{feature.description}</p>
                    </div>
                  </CarouselItem>
                );
              })}
            </CarouselContent>
            <CarouselPrevious className="hidden md:flex" />
            <CarouselNext className="hidden md:flex" />
          </Carousel>
          <CarouselDots
            totalSlides={featuresCarousel.totalSlides}
            currentSlide={featuresCarousel.currentSlide}
            onDotClick={featuresCarousel.scrollTo}
          />
        </div>
      </section>

      {/* Brands Section */}
      <section className="py-20 bg-background">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12 animate-fade-in">
            <h2 className="text-4xl font-bold mb-4">Encontre seu veículo pela marca</h2>
            <p className="text-xl text-muted-foreground">
              Selecione a marca de sua preferência
            </p>
          </div>
          <Carousel
            opts={{ align: "start", loop: true }}
            setApi={brandsCarousel.setApi}
            className="w-full max-w-5xl mx-auto"
          >
            <CarouselContent>
              {uniqueBrands.map((brand) => (
                <CarouselItem key={brand} className="basis-1/3">
                  <Link to={`/vehicles?brand=${encodeURIComponent(brand)}`}>
                    <div className="p-8 rounded-lg bg-card border border-border hover:border-primary hover:shadow-[var(--shadow-gold)] transition-all duration-300 h-full flex items-center justify-center cursor-pointer group">
                      {BRAND_LOGOS[brand] ? (
                        <img
                          src={BRAND_LOGOS[brand]}
                          alt={brand}
                          className="h-20 w-auto object-contain filter grayscale group-hover:grayscale-0 transition-all duration-300"
                        />
                      ) : (
                        <h3 className="text-2xl font-bold text-center group-hover:text-primary transition-colors">
                          {brand}
                        </h3>
                      )}
                    </div>
                  </Link>
                </CarouselItem>
              ))}
            </CarouselContent>
            <CarouselPrevious className="hidden md:flex" />
            <CarouselNext className="hidden md:flex" />
          </Carousel>
          <CarouselDots
            totalSlides={brandsCarousel.totalSlides}
            currentSlide={brandsCarousel.currentSlide}
            onDotClick={brandsCarousel.scrollTo}
          />
        </div>
      </section>

      {/* Featured Vehicles */}
      {featuredVehicles && featuredVehicles.length > 0 && (
        <section className="py-20 bg-secondary">
          <div className="container mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-12 animate-fade-in">
              <h2 className="text-4xl font-bold mb-4">Veículos em Destaque</h2>
              <p className="text-xl text-muted-foreground">
                Confira nossa seleção especial de veículos premium
              </p>
            </div>

            <Carousel
              opts={{ align: "start", loop: true }}
              setApi={featuredCarousel.setApi}
              className="w-full"
            >
              <CarouselContent className="-ml-4">
                {featuredVehicles.map((vehicle) => (
                  <CarouselItem key={vehicle.id} className="pl-4 md:basis-1/2 lg:basis-1/3">
                    <VehicleCard vehicle={vehicle} />
                  </CarouselItem>
                ))}
              </CarouselContent>
              <CarouselPrevious className="hidden md:flex -left-12" />
              <CarouselNext className="hidden md:flex -right-12" />
            </Carousel>
            <CarouselDots
              totalSlides={featuredCarousel.totalSlides}
              currentSlide={featuredCarousel.currentSlide}
              onDotClick={featuredCarousel.scrollTo}
            />

            <div className="text-center mt-12">
              <Link to="/vehicles">
                <Button size="lg" variant="outline" className="border-primary">
                  Ver Todos os Veículos
                  <ArrowRight className="ml-2 w-5 h-5" />
                </Button>
              </Link>
            </div>
          </div>
        </section>
      )}

      {/* Testimonials Section */}
      <section className="py-20 bg-background">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12 animate-fade-in">
            <h2 className="text-4xl font-bold mb-4">O Que Dizem Nossos Clientes</h2>
            <p className="text-xl text-muted-foreground">
              Experiências reais de quem já confiou em nós
            </p>
          </div>
          <Carousel
            opts={{ align: "start", loop: true }}
            plugins={[
              Autoplay({
                delay: 4000,
                stopOnInteraction: false,
                stopOnMouseEnter: false,
              }),
            ]}
            setApi={testimonialsCarousel.setApi}
            className="w-full max-w-5xl mx-auto"
          >
            <CarouselContent>
              {TESTIMONIALS.map((testimonial) => (
                <CarouselItem key={testimonial.name} className="md:basis-1/2 lg:basis-1/3">
                  <div className="p-6 rounded-lg bg-card border border-border h-full flex flex-col">
                    <Quote className="w-10 h-10 text-primary mb-4" />
                    <p className="text-muted-foreground mb-6 flex-grow">
                      "{testimonial.quote}"
                    </p>
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center">
                        <span className="text-primary-foreground font-bold">{testimonial.initials}</span>
                      </div>
                      <div>
                        <p className="font-semibold">{testimonial.name}</p>
                        <p className="text-sm text-muted-foreground">{testimonial.since}</p>
                      </div>
                    </div>
                  </div>
                </CarouselItem>
              ))}
              {/* Additional testimonials not in constants */}
              <CarouselItem className="md:basis-1/2 lg:basis-1/3">
                <div className="p-6 rounded-lg bg-card border border-border h-full flex flex-col">
                  <Quote className="w-10 h-10 text-primary mb-4" />
                  <p className="text-muted-foreground mb-6 flex-grow">
                    "Processo de compra muito simples e rápido. Toda a documentação foi resolvida em poucos dias."
                  </p>
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center">
                      <span className="text-primary-foreground font-bold">AC</span>
                    </div>
                    <div>
                      <p className="font-semibold">Ana Costa</p>
                      <p className="text-sm text-muted-foreground">Cliente desde 2024</p>
                    </div>
                  </div>
                </div>
              </CarouselItem>
              <CarouselItem className="md:basis-1/2 lg:basis-1/3">
                <div className="p-6 rounded-lg bg-card border border-border h-full flex flex-col">
                  <Quote className="w-10 h-10 text-primary mb-4" />
                  <p className="text-muted-foreground mb-6 flex-grow">
                    "Realizei meu sonho de ter um carro novo graças ao financiamento facilitado. Muito obrigado!"
                  </p>
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center">
                      <span className="text-primary-foreground font-bold">PF</span>
                    </div>
                    <div>
                      <p className="font-semibold">Pedro Fernandes</p>
                      <p className="text-sm text-muted-foreground">Cliente desde 2023</p>
                    </div>
                  </div>
                </div>
              </CarouselItem>
            </CarouselContent>
            <CarouselPrevious className="hidden md:flex" />
            <CarouselNext className="hidden md:flex" />
          </Carousel>
          <CarouselDots
            totalSlides={testimonialsCarousel.totalSlides}
            currentSlide={testimonialsCarousel.currentSlide}
            onDotClick={testimonialsCarousel.scrollTo}
          />
        </div>
      </section>

      <Footer />
      <ScrollToTop />
    </div>
  );
};

export default Index;
