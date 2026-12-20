import "server-only";
import { diceFaces, derivedHouse, planets, signs, symbolicSign, type DiceValues } from "./knowledge";
import planetSigns from "./data/planet_sign.json";
import planetHouses from "./data/planet_house.json";
import signHouses from "./data/sign_house.json";
import dignities from "./data/dignities.json";

const index = <T extends { id: string }>(rows: T[]) => new Map(rows.map((row) => [row.id, row]));

const planetSignIndex = index(planetSigns);
const planetHouseIndex = index(planetHouses);
const signHouseIndex = index(signHouses);
const dignityIndex = index(dignities);

export function diceContext(values: DiceValues, base?: number, target?: number) {
  const { planet, sign, house } = diceFaces(values);
  const signKey = `${planet.id}_${sign.id}`;
  const turnedHouse = base && target ? derivedHouse(base, target) : null;
  return {
    rule_version: "1.0.0",
    chart_type: "symbolic_whole_sign_dice",
    combo_id: `${signKey}_${house.id}`,
    planet,
    sign,
    house,
    planet_sign: planetSignIndex.get(signKey),
    planet_house: planetHouseIndex.get(`${planet.id}_${house.id}`),
    sign_house: signHouseIndex.get(`${sign.id}_${house.id}`),
    dignity: dignityIndex.get(signKey)?.states,
    dispositor: planets.find(({ id }) => id === sign.traditional_ruler_id),
    symbolic_ascendant: signs[symbolicSign(sign.number, house.number) - 1],
    derived: turnedHouse === null ? null : { base, target, house: turnedHouse, matchesRoll: turnedHouse === house.number },
  };
}
