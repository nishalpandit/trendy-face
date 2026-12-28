export type Ritual = {
  key: string;
  name: string;
  title: string;
  bg: string;
  accent: string;
  images: string[];
  service: string;
  stages: { name: string; text: string }[];
  feel: string[];
};

const imgs = (k: string) => [1, 2, 3].map((n) => `/ritual/${k}-${n}.jpg`);

export const RITUALS: Ritual[] = [
  {
    key: "rose", name: "Rose", title: "The Rose Petal Facial", bg: "#24111a", accent: "#eda9b8", images: imgs("rose"),
    service: "Rose Petal Facial",
    stages: [
      { name: "Petal", text: "It begins with the damask rose: soft, layered and unmistakably fragrant." },
      { name: "Powder", text: "Dried petals are milled fine, ready to be blended into a mask." },
      { name: "Finish", text: "A cool, creamy rose preparation, massaged in to close your facial." },
    ],
    feel: ["Cleanse", "Exfoliate", "Rose mask", "Face massage"],
  },
  {
    key: "turmeric", name: "Turmeric", title: "The Turmeric Glow Ritual", bg: "#241705", accent: "#f2bd52", images: imgs("turmeric"),
    service: "Turmeric Glow Ritual",
    stages: [
      { name: "Root", text: "Fresh turmeric and saffron, long at home in Indian beauty rituals." },
      { name: "Powder", text: "Ground to a deep gold, measured and mixed for each appointment." },
      { name: "Finish", text: "A warm golden mask, smoothed on and lifted away with care." },
    ],
    feel: ["Cleanse", "Golden mask", "Face massage", "Hydrate"],
  },
  {
    key: "neem", name: "Neem", title: "The Herbal Hair Spa", bg: "#0c1d14", accent: "#b6cf8e", images: imgs("neem"),
    service: "Herbal Hair Spa",
    stages: [
      { name: "Leaf", text: "Neem, hibiscus and aloe, gathered for a ritual that starts at the scalp." },
      { name: "Powder", text: "The leaves are dried and ground into a soft green blend." },
      { name: "Finish", text: "A herbal preparation worked through the lengths with a slow massage." },
    ],
    feel: ["Scalp massage", "Herbal mask", "Steam", "Rinse"],
  },
];
