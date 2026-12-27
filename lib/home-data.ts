export const QUICK_PROMPTS = [
  {
    label: "Habit tracker",
    emoji: "✅",
    prompt:
      "A habit tracker app with daily streaks, reminders, and a weekly progress chart. Clean, calming design with soft greens.",
  },
  {
    label: "Food delivery",
    emoji: "🍜",
    prompt:
      "A food delivery app with restaurant listings, search and filters, a cart, and live order tracking on a map.",
  },
  {
    label: "Fitness coach",
    emoji: "🏋️",
    prompt:
      "A personal fitness coach app with workout plans, an exercise timer, and progress stats with charts.",
  },
  {
    label: "Expense manager",
    emoji: "💸",
    prompt:
      "An expense manager that lets users log spending by category, set monthly budgets, and see spending insights.",
  },
  {
    label: "Travel planner",
    emoji: "✈️",
    prompt:
      "A travel planner app to build day-by-day itineraries, save places, and share trips with friends.",
  },
  {
    label: "Social feed",
    emoji: "💬",
    prompt:
      "A minimal social app with a photo feed, likes, comments, user profiles, and direct messages.",
  },
] as const

/** Showcase gallery items for the landing page (mobile apps + websites). */
export const SHOWCASE_PROMPTS = [
  {
    kind: "Mobile app",
    title: "Food Delivery App",
    blurb: "Browse nearby kitchens, menus, cart, and live order tracking.",
    accent: "#ea580c",
    prompt:
      "Build a food delivery mobile app called Nibble with Sign In, Browse Restaurants, Restaurant Menu, and Order Tracking screens. Include search, nearby restaurant cards, bottom navigation, and a live map for delivery progress. Use a warm Ember light theme with orange primary and soft neutrals.",
  },
  {
    kind: "Mobile app",
    title: "Habit Tracker",
    blurb: "Daily streaks, reminders, and a calm weekly progress chart.",
    accent: "#059669",
    prompt:
      "Build a habit tracker mobile app with a home dashboard, habit list, streak calendar, reminders, and weekly progress charts. Clean calming greens, soft cards, and Light/Dark theme support.",
  },
  {
    kind: "Website",
    title: "SaaS Waitlist Site",
    blurb: "Hero, feature grid, social proof, and email waitlist form.",
    accent: "#2563eb",
    prompt:
      "Build a polished SaaS waitlist website for a productivity product. Include a bold hero, feature grid, social proof quotes, pricing teaser, and an email waitlist form with confirmation state.",
  },
  {
    kind: "Mobile app",
    title: "Booking App",
    blurb: "Discover venues, pick a time slot, and confirm reservations.",
    accent: "#7c3aed",
    prompt:
      "Build a booking mobile app for local experiences: discovery feed, venue detail, calendar time-slot picker, guest info form, and booking confirmation with QR ticket.",
  },
  {
    kind: "Mobile app",
    title: "Fitness Coach",
    blurb: "Workout plans, exercise timer, and progress stats.",
    accent: "#dc2626",
    prompt:
      "Build a personal fitness coach mobile app with workout plans, an exercise timer, rest intervals, and progress stats with weekly charts. Energetic but clean UI with Light and Dark themes.",
  },
  {
    kind: "Website",
    title: "Agency Portfolio",
    blurb: "Case studies, services, and a contact CTA for a studio site.",
    accent: "#0f172a",
    prompt:
      "Build an agency portfolio website with a full-bleed hero, selected case studies grid, services section, team strip, and a clear contact/CTA section. Editorial typography and generous whitespace.",
  },
] as const

export const SET_PROMPT_EVENT = "builddora:set-prompt"
