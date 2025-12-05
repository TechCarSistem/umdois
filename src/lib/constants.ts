/**
 * Application constants and static data
 */

// Brand logos mapping
import toyotaLogo from "@/assets/brands/toyota.png";
import hondaLogo from "@/assets/brands/honda.png";
import fordLogo from "@/assets/brands/ford.png";
import chevroletLogo from "@/assets/brands/chevrolet.png";
import volkswagenLogo from "@/assets/brands/volkswagen.png";
import fiatLogo from "@/assets/brands/fiat.png";
import hyundaiLogo from "@/assets/brands/hyundai.png";
import nissanLogo from "@/assets/brands/nissan.png";

export const BRAND_LOGOS: Record<string, string> = {
  Toyota: toyotaLogo,
  Honda: hondaLogo,
  Ford: fordLogo,
  Chevrolet: chevroletLogo,
  Volkswagen: volkswagenLogo,
  Fiat: fiatLogo,
  Hyundai: hyundaiLogo,
  Nissan: nissanLogo,
};

// Navigation links
export const NAV_LINKS = [
  { name: "Home", path: "/" },
  { name: "Veículos", path: "/vehicles" },
  { name: "Contato", path: "/contact" },
] as const;

// Features/Benefits data
export interface Feature {
  icon: "shield" | "star" | "thumbsUp";
  title: string;
  description: string;
}

export const FEATURES: Feature[] = [
  {
    icon: "shield",
    title: "Garantia de Qualidade",
    description: "Todos os veículos revisados e com procedência verificada",
  },
  {
    icon: "star",
    title: "Melhor Atendimento",
    description: "Equipe especializada pronta para ajudar você",
  },
  {
    icon: "thumbsUp",
    title: "Melhores Condições",
    description: "Financiamento facilitado e as melhores taxas",
  },
];

// Testimonials data
export interface Testimonial {
  initials: string;
  name: string;
  since: string;
  quote: string;
}

export const TESTIMONIALS: Testimonial[] = [
  {
    initials: "MR",
    name: "Maria Rodrigues",
    since: "Cliente desde 2024",
    quote:
      "Excelente atendimento! Encontrei o carro perfeito e o processo foi super tranquilo. Recomendo!",
  },
  {
    initials: "JS",
    name: "João Silva",
    since: "Cliente desde 2023",
    quote:
      "Profissionais sérios e transparentes. Comprei meu veículo com total confiança e segurança.",
  },
  {
    initials: "AS",
    name: "Ana Santos",
    since: "Cliente desde 2024",
    quote:
      "A melhor experiência que tive comprando um carro. Equipe atenciosa e preços justos!",
  },
];
