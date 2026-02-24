import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";

import { Button } from "../../components/ui/Button";


export default function Home() {

  return (
    <div className="flex flex-col">
      {/* HERO */}
      <section className="relative h-[75vh] w-full text-white overflow-hidden">
        <img
          src="/hero.jpg"
          alt="Edificio patrimonial de la Universidad Central del Ecuador"
          className="absolute inset-0 h-full w-full object-cover"
        />

        <div className="absolute inset-0 bg-primary/70" />

        <div className="relative z-10 flex min-h-[75vh] flex-col items-center justify-center px-4 text-center text-primary-foreground">
          <h1 className="font-headline text-4xl md:text-6xl lg:text-7xl font-bold tracking-tight">
            Tesis Rutas
          </h1>

          <p className="mt-4 max-w-2xl text-base md:text-lg lg:text-xl text-primary-foreground/90">
            Descubre las rutas turísticas y puntos de interés patrimoniales
            validados por la Universidad Central del Ecuador.
          </p>

          <Button
            asChild
            variant="secondary"
            className="mt-8 px-8 text-lg"
          >
            <Link to="/rutas">
              Explorar Rutas
              <ArrowRight className="ml-2 h-5 w-5" />
            </Link>
          </Button>
        </div>
      </section>

      {/* SOBRE EL PROYECTO */}
      <section className="bg-card text-card-foreground py-16 lg:py-24">
        <div className="container mx-auto px-4">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div>
              <h2 className="font-headline text-3xl md:text-4xl font-bold text-primary">
                Sobre el Proyecto
              </h2>

              <p className="mt-4 text-lg text-muted-foreground">
                TesisRutas es una iniciativa innovadora para la catalogación,
                visualización y generación de rutas turísticas inteligentes.
                Nuestro objetivo es promover el patrimonio cultural y natural,
                ofreciendo a los visitantes una experiencia única y
                enriquecedora.
              </p>

              <p className="mt-4 text-lg text-muted-foreground">
                Utilizando tecnología de punta y la rigurosidad académica de la
                UCE, esta plataforma te permite explorar destinos verificados y
                seguir rutas temáticas diseñadas por expertos.
              </p>

              <div className="mt-8 flex gap-4">
                <Button asChild variant="outline">
                  <Link to="/destinos">Ver Destinos</Link>
                </Button>

                <Button asChild variant="secondary">
                  <Link to="/register">Únete Ahora</Link>
                </Button>
              </div>
            </div>

            {/* GALERÍA */}
            <div className="grid grid-cols-2 gap-4">
              <div className="relative aspect-square">
                <img
                  src="/busto.jpg"
                  alt="Busto patrimonial del campus universitario"
                  className="h-full w-full rounded-lg object-cover shadow-md"
                />
              </div>

              <div className="relative aspect-square mt-8">
                <img
                  src="/mural.jpg"
                  alt="Mural artístico del patrimonio universitario"
                  className="h-full w-full rounded-lg object-cover shadow-md"
                />
              </div>

              <div className="relative aspect-square -mt-8">
                <img
                  src="/museo.jpg"
                  alt="Espacio museográfico de la Universidad Central del Ecuador"
                  className="h-full w-full rounded-lg object-cover shadow-md"
                />
              </div>

              <div className="relative aspect-square">
                <img
                  src="/reloj_bustos.jpg"
                  alt="Reloj histórico del campus universitario"
                  className="h-full w-full rounded-lg object-cover shadow-md"
                />
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}