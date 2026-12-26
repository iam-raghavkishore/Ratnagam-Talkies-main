export function serviceImage(_title: string, cover: string) {
  return cover || "";
}

export function serviceCatalogueUrl(title?: string) {
  return title ? `/services?service=${encodeURIComponent(title)}#service-catalog` : "/services#service-catalog";
}
