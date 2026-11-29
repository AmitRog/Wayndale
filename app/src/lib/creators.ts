/** SAMPLE creator profiles — fictional people, written to demonstrate the marketplace. */
export interface Creator {
  slug: string;
  name: string;
  discipline: string;
  city: string;
  statement: string;
  bio: string;
  philosophy: string[];
  collection: { title: string; note: string };
  hue: string;
}
export const CREATORS: Creator[] = [
  {
    slug: "ilan-varga",
    name: "Ilan Varga",
    discipline: "Architect",
    city: "Tel Aviv",
    statement: "I draw buildings for a living. These are the ones small enough to wear.",
    bio: "Fifteen years of drawing façades left Ilan with a sketchbook of details too small for any building: a cantilever, a reveal, the shadow line under a lintel. He has never sat at a jeweller's bench.",
    philosophy: ["Mass before ornament.", "A flat plane is a decision.", "If it needs engraving, it is not finished."],
    collection: { title: "Load-Bearing", note: "Three studies in weight and support" },
    hue: "#9aa39a",
  },
  {
    slug: "noor-castellane",
    name: "Noor Castellane",
    discipline: "Textile colourist",
    city: "Lisbon",
    statement: "Two colours that should not work, set close enough to argue.",
    bio: "Noor mixes dye lots for a weaving mill. She came to stones the way she comes to thread — by putting one next to another and waiting to see which one changes.",
    philosophy: ["Symmetry is a default, not a virtue.", "Colour first, carat second.", "Low settings. Real life has door handles."],
    collection: { title: "Adjacent", note: "Stones in conversation" },
    hue: "#c9836c",
  },
  {
    slug: "mirei-okonkwo",
    name: "Mirei Okonkwo",
    discipline: "Ceramicist",
    city: "Rotterdam",
    statement: "I wanted the line my thumb leaves in wet clay, but in metal.",
    bio: "Mirei throws porcelain and has always envied metal for holding an edge. Her pieces carry no stones; the surface is asked to do everything.",
    philosophy: ["One gesture per piece.", "Edges should move.", "Polish is a material."],
    collection: { title: "Thrown", note: "Forms turned once and left alone" },
    hue: "#b9a48a",
  },
];
export const creatorBySlug = (s: string) => CREATORS.find((c) => c.slug === s);
