import { expect, it } from "vitest";
import { cartellePerAccount } from "./cartelle-drive";

it("indirizza entrambe le cartelle al profilo aziendale, senza indici di sessione", () => {
  for (const link of Object.values(cartellePerAccount("Admin@truedesign.it"))) {
    expect(new URL(link).searchParams.get("authuser")).toBe("admin@truedesign.it");
    expect(new URL(link).pathname).toMatch(/^\/drive\/folders\//);
  }
});
it("chiede di scegliere un profilo se manca una mail aziendale", () => {
  for (const email of [undefined, "utente@example.com"]) {
    expect(new URL(cartellePerAccount(email).foto).pathname).toBe("/AccountChooser");
  }
});
