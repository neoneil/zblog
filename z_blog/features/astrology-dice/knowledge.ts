import planets from "./data/planets.json";
import signs from "./data/signs.json";
import houses from "./data/houses.json";

export { planets, signs, houses };
export type DiceValues = [planet: number, sign: number, house: number];
export type DiceLanguage = "zh" | "en";

export function diceFaces([planet, sign, house]: DiceValues) {
  return { planet: planets[planet - 1], sign: signs[sign - 1], house: houses[house - 1] };
}

export function symbolicSign(sign: number, house: number) {
  return ((sign - house + 12) % 12) + 1;
}

export function derivedHouse(base: number, target: number) {
  return ((base + target - 2) % 12) + 1;
}
