import Link from "next/link";

export default function TourStepNotFound() {
  return (
    <main className="flex min-h-[50vh] flex-col items-center justify-center gap-4 px-6 text-center">
      <h1 className="text-2xl font-bold">Paso del recorrido no encontrado</h1>
      <Link href="/tour/1" className="text-cyan-300 underline">
        Empezar el recorrido
      </Link>
    </main>
  );
}
