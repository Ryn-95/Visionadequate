// Les chemins locaux sont conservés sans encodage dans les données et le système de fichiers.
export const assetPath = (path: string) => path.split("/").map(encodeURIComponent).join("/");
export const logoPath = assetPath("/assets/RYN/LOGO NOIR ,BLANC, ROUGE/58959_VISION ADEQUATE_AK-01.png");
