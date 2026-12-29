// One ceramics course shared by the e-learning templates (my courses, course page, classroom and
// the exercise), so the same teacher, modules and photos show up on every screen. The course,
// the teacher, the numbers and the prices are invented.
import { useMemo } from "react";
import { useCurrency, useLocale } from "../index";
import { photos } from "./photos";

export interface CourseLesson {
  id: string;
  title: string;
  minutes: number;
  /** What the lesson covers, shown under the player. */
  about: string;
  /** A lesson that anyone can watch before buying. */
  preview?: boolean;
  photo: string;
}
export interface CourseModule {
  id: string;
  title: string;
  lessons: CourseLesson[];
}

export const teacher = {
  name: "Helena Duarte",
  role: "Ceramist, 18 years at the wheel",
  photo: photos.teacherHelena,
  students: 12840,
  courses: 4,
};

export const course = {
  id: "ceramics",
  title: "Ceramics from scratch",
  subtitle: "From wedging the clay to your first glazed bowl, at the wheel and by hand.",
  cover: photos.courseCover,
  rating: 4.8,
  reviews: 1204,
  students: 9312,
  price: 297,
  was: 397,
  updated: "December 2026",
  learn: [
    "Wedge and center the clay without it wobbling",
    "Pull walls up to a 20 cm vase",
    "Trim a foot ring at leather hard",
    "Mix and apply two glazes safely",
    "Load a kiln and read a firing chart",
    "Price and photograph your pieces",
  ],
  includes: ["3 h 30 min of video", "6 printable sheets", "Certificate at the end", "Lifetime access"],
};

export const modules: CourseModule[] = [
  {
    id: "m1",
    title: "Clay and tools",
    lessons: [
      { id: "l1", title: "What you need to start", minutes: 9, about: "The clay, the tools and the apron you need for the first month, and what can wait until later.", preview: true, photo: photos.courseCover },
      { id: "l2", title: "Wedging the clay", minutes: 14, about: "Helena wedges the clay in a spiral until no air is left inside, so it does not crack in the kiln.", preview: true, photo: photos.lessonCenter },
      { id: "l3", title: "Setting up the wheel", minutes: 11, about: "Height of the seat, speed of the wheel and where the water bowl goes, before the first piece.", photo: photos.lessonCup },
    ],
  },
  {
    id: "m2",
    title: "At the wheel",
    lessons: [
      { id: "l4", title: "Centering", minutes: 18, about: "Helena presses the clay into a cone and down again until it runs still under your hands.", photo: photos.lessonCenter },
      { id: "l5", title: "Opening and pulling the walls", minutes: 22, about: "Helena opens the centered clay and pulls the walls in three passes. Keep the base as thick as your little finger and thinner towards the rim.", photo: photos.lessonWalls },
      { id: "l6", title: "A cylinder that stands", minutes: 19, about: "A cylinder with straight walls of even thickness, the shape every later piece starts from.", photo: photos.lessonCup },
      { id: "l7", title: "From cylinder to bowl", minutes: 16, about: "Helena opens the cylinder from the inside with a rib until it becomes a bowl, without thinning the rim.", photo: photos.lessonCup },
    ],
  },
  {
    id: "m3",
    title: "Finishing",
    lessons: [
      { id: "l8", title: "Leather hard: when to trim", minutes: 12, about: "How to tell when a piece is ready to trim: firm to the touch, cool, and still darker than dry clay.", photo: photos.lessonTrim },
      { id: "l9", title: "Trimming a foot ring", minutes: 17, about: "Helena centers the bowl upside down and cuts the foot ring with a loop tool.", photo: photos.lessonTrim },
      { id: "l10", title: "Handles and spouts", minutes: 15, about: "Pulling a handle, letting it set and joining it to the cup so it does not crack when it dries.", photo: photos.lessonTrim },
    ],
  },
  {
    id: "m4",
    title: "Glaze and kiln",
    lessons: [
      { id: "l11", title: "Glazes without fear", minutes: 20, about: "What a glaze is made of, how it changes in the kiln, and the three Helena uses most.", photo: photos.lessonGlaze },
      { id: "l12", title: "Dipping and brushing", minutes: 14, about: "Two ways to glaze a bowl, how long to dip it and how thick a brushed coat should be.", photo: photos.lessonGlaze },
      { id: "l13", title: "Loading the kiln", minutes: 13, about: "Where each piece goes on the shelves, how far apart, and why glazed pieces never touch.", photo: photos.lessonKiln },
      { id: "l14", title: "Your first firing", minutes: 10, about: "The firing curve hour by hour, and opening the kiln only when it is below 100 \u00b0C.", photo: photos.lessonKiln },
    ],
  },
];

export const lessons = modules.flatMap((module) => module.lessons.map((lesson) => ({ ...lesson, module })));
export const courseMinutes = lessons.reduce((sum, lesson) => sum + lesson.minutes, 0);
/** The lessons Lia has finished: the first module and the first lesson at the wheel. */
export const doneAtStart = ["l1", "l2", "l3", "l4"];
export const currentAtStart = "l5";

export const duration = (minutes: number) =>
  minutes < 60 ? `${minutes} min` : `${Math.floor(minutes / 60)} h ${String(minutes % 60).padStart(2, "0")} min`;

/** Other courses of the same school: in progress on "My courses" and in the catalog. */
export const otherCourses = [
  { id: "bread", title: "Sourdough at home", teacher: "Marco Lins", cover: photos.courseBread, lessons: 12, done: 9, rating: 4.9, reviews: 2310, price: 189, topic: "cooking" },
  { id: "watercolor", title: "Watercolor for beginners", teacher: "Íris Prado", cover: photos.courseWatercolor, lessons: 16, done: 2, rating: 4.7, reviews: 860, price: 159, topic: "art" },
  { id: "wood", title: "Woodworking basics", teacher: "Rafael Couto", cover: photos.courseWood, lessons: 20, done: 0, rating: 4.8, reviews: 540, price: 349, topic: "home" },
  { id: "garden", title: "A kitchen garden in pots", teacher: "Dora Vieira", cover: photos.courseGarden, lessons: 10, done: 0, rating: 4.6, reviews: 1120, price: 129, topic: "home" },
  { id: "glazes", title: "High-fire glazes", teacher: teacher.name, cover: photos.lessonGlaze, lessons: 14, done: 0, rating: 4.9, reviews: 312, price: 249, topic: "crafts" },
  { id: "big-pieces", title: "Large pieces at the wheel", teacher: teacher.name, cover: photos.lessonCenter, lessons: 11, done: 0, rating: 4.8, reviews: 198, price: 279, topic: "crafts" },
] as const;

/** Prices in the currency and language of the page; whole numbers unless `cents` is asked. */
export function useMoney() {
  const locale = useLocale();
  const currency = useCurrency();
  return useMemo(() => {
    const whole = new Intl.NumberFormat(locale, { style: "currency", currency, maximumFractionDigits: 0 });
    const exact = new Intl.NumberFormat(locale, { style: "currency", currency, minimumFractionDigits: 2, maximumFractionDigits: 2 });
    return (value: number, cents = false) => (cents ? exact : whole).format(value);
  }, [locale, currency]);
}

/** Counts in the language of the page: 9,312 in English, 9.312 in Portuguese. */
export function useCount() {
  const locale = useLocale();
  return useMemo(() => {
    const format = new Intl.NumberFormat(locale);
    return (value: number) => format.format(value);
  }, [locale]);
}
