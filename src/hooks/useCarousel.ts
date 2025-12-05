import { useState, useEffect } from "react";
import type { CarouselApi } from "@/components/ui/carousel";

interface CarouselState {
  api: CarouselApi | undefined;
  setApi: (api: CarouselApi | undefined) => void;
  currentSlide: number;
  totalSlides: number;
  scrollTo: (index: number) => void;
}

/**
 * Custom hook for carousel state management
 * Handles slide tracking and navigation for Embla carousels
 */
export const useCarousel = (): CarouselState => {
  const [api, setApi] = useState<CarouselApi>();
  const [currentSlide, setCurrentSlide] = useState(0);
  const [totalSlides, setTotalSlides] = useState(0);

  useEffect(() => {
    if (!api) return;

    setTotalSlides(api.scrollSnapList().length);
    setCurrentSlide(api.selectedScrollSnap());

    const onSelect = () => {
      setCurrentSlide(api.selectedScrollSnap());
    };

    api.on("select", onSelect);

    return () => {
      api.off("select", onSelect);
    };
  }, [api]);

  const scrollTo = (index: number) => {
    api?.scrollTo(index);
  };

  return {
    api,
    setApi,
    currentSlide,
    totalSlides,
    scrollTo,
  };
};
