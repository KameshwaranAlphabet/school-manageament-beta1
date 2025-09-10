
"use client"

import React from 'react'
import Autoplay from "embla-carousel-autoplay"
import {
  Carousel,
  CarouselContent,
  CarouselItem,
} from "@/components/ui/carousel"
import { Card } from '../ui/card'
import { UtensilsCrossed } from 'lucide-react'


const quotes = [
    { text: "A meal made with love is a feast for the soul. Waste not a single bite." },
    { text: "From our kitchen to your plate, every ingredient is chosen with care. Savor the love in every meal." },
    { text: "Don't waste food. It's like throwing away a piece of your heart... and ours." },
    { text: "Take what you'll eat, eat what you take. Let's cherish our food and the hands that make it." },
    { text: "Every grain of rice matters. Appreciate the journey from farm to fork." },
]

export function FoodQuotes() {
  const plugin = React.useRef(
    Autoplay({ delay: 4000, stopOnInteraction: false })
  )

  return (
    <Card className="shadow-2xl">
        <Carousel
            plugins={[plugin.current]}
            className="w-full"
            onMouseEnter={plugin.current.stop}
            onMouseLeave={plugin.current.reset}
            opts={{
                loop: true,
            }}
        >
            <CarouselContent>
                {quotes.map((quote, index) => (
                    <CarouselItem key={index}>
                        <div className="p-8 md:p-12">
                            <div className="flex flex-col items-center justify-center text-center">
                                <UtensilsCrossed className="h-8 w-8 text-primary/50 mb-4" />
                                <p className="text-sm md:text-base font-medium italic text-foreground/80 max-w-4xl mx-auto">
                                    "{quote.text}"
                                </p>
                            </div>
                        </div>
                    </CarouselItem>
                ))}
            </CarouselContent>
        </Carousel>
    </Card>
  )
}
