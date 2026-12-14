import type { Categoria } from "../domain/cartelle";

export const cartelleDrive: Record<Categoria | "archivio", string> = {
  archivio: "https://drive.google.com/drive/folders/14HxWQrcjBcQIQJuopgDLg4b3iLZPZFky",
  Shooting: "https://drive.google.com/drive/folders/1BgH3lvFhULjF56Dv3zrrepnaHs51UJQ5",
  Progetto: "https://drive.google.com/drive/folders/1PCrgjhZmjanWdhIKqSf2nlC07XOq1Mmx",
  "Still-life": "https://drive.google.com/drive/folders/1fhscvYnBUKhmk3xhINdnhbLXg4NXG-MX",
};
