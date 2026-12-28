export type City = { id: string; es: string; en: string; tz: string; cur: string; lat: number; lng: number };

const c = (id: string, es: string, en: string, tz: string, cur: string, lat: number, lng: number): City =>
  ({ id, es, en, tz, cur, lat, lng });

/** Para añadir una ciudad basta con una línea más. */
export const CITIES: City[] = [
  c("amsterdam", "Ámsterdam", "Amsterdam", "Europe/Amsterdam", "EUR", 52.37, 4.9),
  c("barcelona", "Barcelona", "Barcelona", "Europe/Madrid", "EUR", 41.39, 2.17),
  c("berlin", "Berlín", "Berlin", "Europe/Berlin", "EUR", 52.52, 13.4),
  c("bilbao", "Bilbao", "Bilbao", "Europe/Madrid", "EUR", 43.26, -2.93),
  c("bogota", "Bogotá", "Bogotá", "America/Bogota", "COP", 4.71, -74.07),
  c("buenos-aires", "Buenos Aires", "Buenos Aires", "America/Argentina/Buenos_Aires", "ARS", -34.6, -58.38),
  c("cali", "Cali", "Cali", "America/Bogota", "COP", 3.45, -76.53),
  c("cartagena", "Cartagena de Indias", "Cartagena (Colombia)", "America/Bogota", "COP", 10.39, -75.48),
  c("cdmx", "Ciudad de México", "Mexico City", "America/Mexico_City", "MXN", 19.43, -99.13),
  c("lima", "Lima", "Lima", "America/Lima", "PEN", -12.05, -77.04),
  c("lisboa", "Lisboa", "Lisbon", "Europe/Lisbon", "EUR", 38.72, -9.14),
  c("londres", "Londres", "London", "Europe/London", "GBP", 51.51, -0.13),
  c("madrid", "Madrid", "Madrid", "Europe/Madrid", "EUR", 40.42, -3.7),
  c("malaga", "Málaga", "Málaga", "Europe/Madrid", "EUR", 36.72, -4.42),
  c("medellin", "Medellín", "Medellín", "America/Bogota", "COP", 6.24, -75.58),
  c("miami", "Miami", "Miami", "America/New_York", "USD", 25.76, -80.19),
  c("milan", "Milán", "Milan", "Europe/Rome", "EUR", 45.46, 9.19),
  c("nueva-york", "Nueva York", "New York", "America/New_York", "USD", 40.71, -74.01),
  c("oporto", "Oporto", "Porto", "Europe/Lisbon", "EUR", 41.15, -8.61),
  c("palma", "Palma", "Palma", "Europe/Madrid", "EUR", 39.57, 2.65),
  c("paris", "París", "Paris", "Europe/Paris", "EUR", 48.86, 2.35),
  c("quito", "Quito", "Quito", "America/Guayaquil", "USD", -0.18, -78.47),
  c("roma", "Roma", "Rome", "Europe/Rome", "EUR", 41.9, 12.5),
  c("santiago", "Santiago de Chile", "Santiago", "America/Santiago", "CLP", -33.45, -70.67),
  c("sevilla", "Sevilla", "Seville", "Europe/Madrid", "EUR", 37.39, -5.98),
  c("valencia", "Valencia", "Valencia", "Europe/Madrid", "EUR", 39.47, -0.38),
];

export const cityById = (id: string) => CITIES.find((x) => x.id === id) ?? CITIES[25];

export function nearestCity(lat: number, lng: number) {
  const k = Math.cos((lat * Math.PI) / 180);
  const d = (x: City) => (x.lat - lat) ** 2 + ((x.lng - lng) * k) ** 2;
  return CITIES.reduce((a, b) => (d(b) < d(a) ? b : a));
}
