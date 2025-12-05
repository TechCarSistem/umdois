interface CarouselDotsProps {
  totalSlides: number;
  currentSlide: number;
  onDotClick: (index: number) => void;
}

/**
 * Reusable carousel dot indicators component
 */
export const CarouselDots = ({
  totalSlides,
  currentSlide,
  onDotClick,
}: CarouselDotsProps) => {
  if (totalSlides === 0) return null;

  return (
    <div className="flex justify-center gap-2 mt-4">
      {Array.from({ length: totalSlides }).map((_, index) => (
        <button
          key={index}
          className={`w-2 h-2 rounded-full transition-all duration-300 ${
            index === currentSlide
              ? "bg-primary w-6"
              : "bg-muted-foreground/30 hover:bg-muted-foreground/50"
          }`}
          onClick={() => onDotClick(index)}
          aria-label={`Ir para slide ${index + 1}`}
        />
      ))}
    </div>
  );
};
