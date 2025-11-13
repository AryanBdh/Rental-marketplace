"use client";

import { useState } from "react";
import {
  Car,
  Sofa,
  Tv,
  Building2,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

const categories = [
  {
    id: 1,
    title: "Vehicles",
    icon: Car,
    color: "text-blue-600",
    bgColor: "bg-blue-50",
  },
  {
    id: 2,
    title: "Furniture",
    icon: Sofa,
    color: "text-amber-600",
    bgColor: "bg-amber-50",
  },
  {
    id: 3,
    title: "Electronics",
    icon: Tv,
    color: "text-purple-600",
    bgColor: "bg-purple-50",
  },
  {
    id: 4,
    title: "Real Estate",
    icon: Building2,
    color: "text-green-600",
    bgColor: "bg-green-50",
  },
];

export function CategoryCards() {
  const [currentIndex, setCurrentIndex] = useState(0);
  const itemsPerView = {
    mobile: 1,
    tablet: 2,
    desktop: 3,
  };

  const handlePrev = () => {
    setCurrentIndex((prevIndex) => Math.max(prevIndex - 1, 0));
  };

  const handleNext = () => {
    setCurrentIndex((prevIndex) =>
      Math.min(prevIndex + 1, categories.length - itemsPerView.desktop)
    );
  };

  const getVisibleItems = () => {
    return categories.slice(currentIndex, currentIndex + itemsPerView.desktop);
  };

  return (
    <section className="py-16 md:py-24 px-4 bg-background">
      <div className="max-w-6xl mx-auto">
        <div className="mb-12">
          <h2 className="text-3xl md:text-4xl font-bold text-center mb-3 text-foreground">
            Browse by Category
          </h2>
          <p className="text-center text-muted-foreground leading-relaxed">
            Find exactly what you need from our diverse range of rental
            categories
          </p>
        </div>

        <div className="relative flex items-center gap-4">
          {/* Left Arrow */}
          <button
            onClick={handlePrev}
            disabled={currentIndex === 0}
            className="flex-shrink-0 p-2 bg-primary text-white rounded-full hover:bg-secondary transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            aria-label="Previous category"
          >
            <ChevronLeft className="w-6 h-6" />
          </button>

          {/* Carousel Container */}
          <div className="flex-1 overflow-hidden">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 transition-all duration-300">
              {getVisibleItems().map((category) => {
                const Icon = category.icon;

                return (
                  <div
                    key={category.id}
                    className="flex flex-col items-center gap-4 p-6 md:p-8 rounded-2xl bg-white border border-border shadow-md hover:shadow-lg transition-shadow"
                  >
                    <div
                      className={`w-16 h-16 rounded-xl ${category.bgColor} flex items-center justify-center flex-shrink-0`}
                    >
                      <Icon className={`w-8 h-8 ${category.color}`} />
                    </div>
                    <h3 className="text-lg md:text-xl font-bold text-foreground text-center leading-tight">
                      {category.title}
                    </h3>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right Arrow */}
          <button
            onClick={handleNext}
            disabled={currentIndex >= categories.length - itemsPerView.desktop}
            className="flex-shrink-0 p-2 bg-primary text-white rounded-full hover:bg-secondary transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            aria-label="Next category"
          >
            <ChevronRight className="w-6 h-6" />
          </button>
        </div>

        {/* Dot Indicators */}
        <div className="flex justify-center gap-2 mt-8">
          {Array.from({
            length: categories.length - itemsPerView.desktop + 1,
          }).map((_, index) => (
            <button
              key={index}
              onClick={() => setCurrentIndex(index)}
              className={`w-2 h-2 rounded-full transition-all ${
                index === currentIndex ? "bg-primary w-6" : "bg-border"
              }`}
              aria-label={`Go to category slide ${index + 1}`}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
