/**
 * Utility functions for vehicle data formatting
 * Used across VehicleCard, VehicleDetail, AdminVehicles
 */

export const formatPrice = (price: number): string => {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  }).format(price);
};

export const formatMileage = (mileage: number): string => {
  return new Intl.NumberFormat("pt-BR").format(mileage);
};

const TRANSMISSION_LABELS: Record<string, string> = {
  manual: "Manual",
  automatic: "Automático",
  "automated-manual": "Automatizado",
};

export const getTransmissionLabel = (transmission: string): string => {
  return TRANSMISSION_LABELS[transmission] || transmission;
};

const FUEL_LABELS: Record<string, string> = {
  gasoline: "Gasolina",
  diesel: "Diesel",
  flex: "Flex",
  electric: "Elétrico",
  hybrid: "Híbrido",
};

export const getFuelLabel = (fuel: string): string => {
  return FUEL_LABELS[fuel] || fuel;
};
