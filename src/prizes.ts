export type PrizeId = "bonbons" | "barbapapa" | "pochette";
const junior = {
  bonbons: {
    emoji: "🍬",
    label: "Assiette de bonbons",
    short: "Bonbons",
    color: "#ffca32",
    glow: "rgba(255,202,50,0.6)",
  },
  barbapapa: {
    emoji: "🎫",
    label: "Goodies",
    short: "Goodies",
    color: "#ba95ff",
    glow: "rgba(186,149,255,0.6)",
  },
  pochette: {
    emoji: "🎁",
    label: "Pochette surprise",
    short: "Surprise",
    color: "#ff629c",
    glow: "rgba(255,98,156,0.6)",
  },
};
const adult = {
  bonbons: {
    ...junior.bonbons,
    emoji: "🥃",
    label: "1 Shooter",
    short: "Shooter",
  },
  barbapapa: {
    ...junior.barbapapa,
    emoji: "🍭",
    label: "Barbe à papa",
    short: "Barbe à papa",
  },
  pochette: {
    ...junior.pochette,
    emoji: "🥃",
    label: "Tournée de shooters",
    short: "Tournée",
  },
};
export const rewards = (adults: boolean) => (adults ? adult : junior);
