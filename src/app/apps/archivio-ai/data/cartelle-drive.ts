export const cartelleDrive = {
  foto: "https://drive.google.com/drive/folders/14HxWQrcjBcQIQJuopgDLg4b3iLZPZFky",
  addestramento: "https://drive.google.com/drive/folders/12iL9Omg8zkk_bSi0zzIo2HkZnl4HidBX",
};

export function cartellePerAccount(email?: string) {
  const account = email?.trim().toLowerCase();
  const apri = (url: string) => account?.endsWith("@truedesign.it")
    ? url + "?authuser=" + encodeURIComponent(account)
    : "https://accounts.google.com/AccountChooser?continue=" + encodeURIComponent(url);
  return { foto: apri(cartelleDrive.foto), addestramento: apri(cartelleDrive.addestramento) };
}
