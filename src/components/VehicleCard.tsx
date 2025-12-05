import { Link } from "react-router-dom";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Calendar, Fuel, Gauge, Settings } from "lucide-react";
import { FavoriteButton } from "@/components/FavoriteButton";
import {
  formatPrice,
  formatMileage,
  getTransmissionLabel,
  getFuelLabel,
} from "@/lib/vehicle-utils";

interface VehicleCardProps {
  vehicle: {
    id: string;
    brand: string;
    model: string;
    year: number;
    price: number;
    mileage: number;
    transmission: string;
    fuel: string;
    image_urls: string[];
    is_featured?: boolean;
  };
}

export const VehicleCard = ({ vehicle }: VehicleCardProps) => {

  return (
    <Card className="group overflow-hidden bg-card hover:shadow-[var(--shadow-card)] transition-all duration-300 animate-fade-in border-border">
      {/* Image */}
      <div className="relative aspect-video overflow-hidden bg-muted">
        <img
          src={vehicle.image_urls[0] || "/placeholder.svg"}
          alt={`${vehicle.brand} ${vehicle.model}`}
          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
        />
        <FavoriteButton vehicleId={vehicle.id} className="absolute top-4 left-4" />
        {vehicle.is_featured && (
          <Badge className="absolute top-4 right-4 bg-gradient-to-r from-primary to-accent border-0 shadow-[var(--shadow-gold)]">
            Destaque
          </Badge>
        )}
      </div>

      <CardContent className="p-6 space-y-4">
        {/* Title */}
        <div>
          <h3 className="text-xl font-bold text-foreground group-hover:text-primary transition-colors">
            {vehicle.brand} {vehicle.model}
          </h3>
          <p className="text-2xl font-bold text-primary mt-2">
            {formatPrice(vehicle.price)}
          </p>
        </div>

        {/* Specs Grid */}
        <div className="grid grid-cols-2 gap-3 pt-4 border-t border-border">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Calendar className="w-4 h-4 text-primary" />
            <span>{vehicle.year}</span>
          </div>
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Gauge className="w-4 h-4 text-primary" />
            <span>{formatMileage(vehicle.mileage)} km</span>
          </div>
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Settings className="w-4 h-4 text-primary" />
            <span>{getTransmissionLabel(vehicle.transmission)}</span>
          </div>
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Fuel className="w-4 h-4 text-primary" />
            <span>{getFuelLabel(vehicle.fuel)}</span>
          </div>
        </div>
      </CardContent>

      <CardFooter className="p-6 pt-0">
        <Link to={`/vehicle/${vehicle.id}`} className="w-full">
          <Button className="w-full bg-gradient-to-r from-primary to-accent hover:shadow-[var(--shadow-gold)] transition-all duration-300">
            Ver Detalhes
          </Button>
        </Link>
      </CardFooter>
    </Card>
  );
};
