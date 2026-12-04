/**
 * Esprit copy: word for word from /workspace/esprit-spa/copy.md (Copy Chief).
 * Single source of truth for every string on the site. Do not edit wording here
 * without a change to copy.md first. Bracketed placeholders stay visible on purpose.
 */

export const CTA = "Book a treatment";
export const LINK_SERVICES = "See the treatments";
export const LINK_VISIT = "How a visit works";

export const ROUTES = {
  home: "/",
  services: "/services",
  about: "/about",
  visit: "/your-visit",
  contact: "/contact",
  book: "/contact#book", // the Contact form is the booking action
} as const;

export const NAV = [
  { label: "Home", href: ROUTES.home },
  { label: "Services", href: ROUTES.services },
  { label: "About", href: ROUTES.about },
  { label: "Your visit", href: ROUTES.visit },
  { label: "Contact", href: ROUTES.contact },
] as const;

export type ContactLine = { text: string; href?: string };

export const FOOTER = {
  wordmark: "Esprit",
  lines: [
    { text: "info@ojasstudio.co", href: "mailto:info@ojasstudio.co" },
    { text: "ojasstudio.co", href: "https://ojasstudio.co" },
    { text: "Dubai, UAE" },
  ] satisfies ContactLine[],
  line: "Esprit, a spa in Dubai.",
};

export const SEO = {
  home: { title: "Esprit | A quiet spa in Dubai", description: "Spa treatments in Dubai. Massages, facials, hammam and body rituals, in quiet rooms. Book a visit at a time that suits you." },
  services: { title: "Spa treatments in Dubai | Esprit", description: "Massages, facials, hammam and body rituals at Esprit, a spa in Dubai. See the menu and book a treatment." },
  about: { title: "About Esprit | A spa in Dubai", description: "Esprit is a spa in Dubai. Quiet rooms and unhurried treatments. Read how a visit works, then book a time." },
  visit: { title: "Your visit | Esprit, a spa in Dubai", description: "How a visit to Esprit works. Booking, arrival, your treatment, and time to rest. Read this before you come." },
  contact: { title: "Contact Esprit | Book a treatment in Dubai", description: "Write to Esprit, a spa in Dubai, or book a treatment. We confirm appointments by email or phone." },
} as const;

export const HOME = {
  room: {
    headline: "Soft light. Cool stone.",
    subline: "You arrive and change. The door closes on the street.",
    body: "Rooms are private. Sound stays low. The hour you booked is the only schedule in the room.",
  },
  treatments: {
    headline: "The treatments, in brief.",
    subline: "A first look at the menu.",
    label: "EXAMPLE SERVICES.",
    note: "Replace the four items below with Esprit's real treatments, durations and prices.",
    items: [
      { name: "Massage.", line: "Warm oil, long strokes, a quiet room.", meta: "[duration], [price]", image: "home-treat-massage" },
      { name: "Facial.", line: "A slow cleanse, a mask, hands on the face and neck.", meta: "[duration], [price]", image: "home-treat-facial" },
      { name: "Hammam.", line: "Steam, black soap, warm marble.", meta: "[duration], [price]", image: "home-treat-hammam" },
      { name: "Body ritual.", line: "A scrub, a wrap, a rest.", meta: "[duration], [price]", image: "home-treat-body" },
    ],
  },
  visit: {
    headline: "What to expect.",
    subline: "A visit has a clear shape. You arrive, you rest, you leave when you are ready.",
    body: "We send the details when you book. The full sequence is under Your visit.",
  },
  close: {
    headline: "Reserve the hour.",
    subline: "Tell us the treatment and a time that suits you. We will confirm by [email or phone].",
  },
};

export const SERVICES = {
  editorNote:
    "Editor note, not for the live page title. The list below is an example menu. Replace names, descriptions, durations and prices with Esprit's real list before launch. Keep the note visible on the design comp until that list arrives.",
  hero: {
    headline: "The treatments.",
    subline: "Paced work, done by hand.",
    label: "EXAMPLE SERVICES.",
    body: "The treatments below are typical of a luxury spa. They are not Esprit's confirmed menu.",
  },
  items: [
    { headline: "Massage", subline: "Oil, pressure, a quiet room.", body: "A full-body massage in a private room. Tell us if you prefer a lighter or firmer hand.", meta: "[duration], [price]", image: "treat-massage" },
    { headline: "Facial", subline: "Cleanse, mask, a slow finish.", body: "A facial in a quiet room. Cleansing, a mask, and a slow massage of the face and neck.", meta: "[duration], [price]", image: "treat-facial" },
    { headline: "Hammam", subline: "Steam, black soap, warm marble.", body: "Time in the steam, a cleanse with black soap and a kessa glove, then a rinse of warm water.", meta: "[duration], [price]", image: "treat-hammam" },
    { headline: "Body rituals", subline: "A scrub, a wrap, a rest.", body: "A salt or oil scrub, a warm wrap, then time to lie still.", meta: "[duration], [price]", image: "treat-body" },
    { headline: "For two", subline: "Two tables, one room, the same hour.", body: "A shared treatment in a private room. Massage, or another pairing from the menu, booked together.", meta: "[duration], [price]", image: "for-two" },
  ],
  close: {
    headline: "Book the one you want.",
    subline: "Choose a treatment and a time. We confirm by [email or phone] before the visit.",
    body: "If you are unsure, start with a massage, or write to us with what you have in mind.",
  },
};

export const ABOUT = {
  hero: { headline: "A spa in Dubai.", subline: "Esprit is a spa for slow treatments. The rooms are quiet." },
  work: {
    headline: "The work is done by hand.",
    subline: "We keep the menu short and the rooms uncluttered.",
    body: "Therapists work with oil, steam, water and linen. We do not rush a treatment to fit a tighter slot.",
  },
  place: {
    headline: "In Dubai.",
    subline: "Esprit is at [address].",
    body: "[A short, factual line on the area once the location is known. Do not invent a neighborhood story.]",
  },
  // "Who you will meet" is omitted: [PROOF NEEDED] in copy.md.
  close: { headline: "Come and see the rooms.", subline: "Book a treatment, or write to us with a question." },
};

export const VISIT = {
  hero: { headline: "How a visit works.", subline: "A simple sequence. You will know what happens at each step." },
  steps: [
    { headline: "1. Book", subline: "Choose a treatment and a time that suits you.", body: "Book on this site, or write to us at [email]. We confirm the appointment by [email or phone]. If you need to change the time, see the notes below.", image: null },
    { headline: "2. Arrive", subline: "Please arrive [arrival time, for example 15 minutes early].", body: "Come to [address]. We will greet you, offer water, and show you to a changing room. If you are late, the treatment may be shortened so the next guest is not delayed.", image: "visit-arrive" },
    { headline: "3. A short form", subline: "We ask a few questions about your health before we begin.", body: "The form helps your therapist choose pressure and products. Answer as you can. If something does not apply, leave it blank or ask us. This is not a medical consultation.", image: "visit-form" },
    { headline: "4. Change", subline: "A robe, slippers, and a private locker.", body: "Undress to your comfort. Your therapist will explain how to lie on the table. Keep on anything you prefer to wear.", image: "robe" },
    { headline: "5. The treatment", subline: "Your therapist begins when you are ready.", body: "Music stays low, or we can leave the room quiet. If the pressure or the heat is not right, say so. The treatment ends without a rush.", image: "visit-treatment" },
    { headline: "6. Rest", subline: "There is time after, if you want it.", body: "Tea or water, a quiet chair, no conversation unless you start one. Leave when you are ready.", image: "visit-rest" },
    { headline: "7. After you leave", subline: "Drink water. Keep the rest of the day simple.", body: "If we used oils or a mask, your therapist will tell you what to avoid for the rest of the day. For any discomfort after a visit, contact us at [phone] or [email].", image: "visit-after" },
  ],
  notes: {
    headline: "A few notes",
    subline: "Please read these before you book.",
    items: [
      "Cancellation: [policy, including the notice period and any fee].",
      "Late arrival: the treatment may be shortened.",
      "Health: tell us about pregnancy, allergies, skin conditions, recent surgery, or anything your therapist should know. We will ask to reschedule if a treatment is not suitable.",
      "Children: [policy].",
      "Phones: please keep them silent in the rooms.",
      "Gift vouchers: [policy, or omit this line].",
      "Payment: [accepted methods].",
    ],
  },
  close: { headline: "When you are ready.", subline: "Book a treatment, or write to us first with a question." },
};

export const CONTACT = {
  hero: { headline: "Write to us. Or book.", subline: "We answer at info@ojasstudio.co." },
  details: {
    headline: "Esprit",
    subline: "Dubai, UAE",
    lines: [
      { text: "info@ojasstudio.co", href: "mailto:info@ojasstudio.co" },
      { text: "ojasstudio.co", href: "https://ojasstudio.co" },
    ] satisfies ContactLine[],
  },
  form: {
    headline: "Book a treatment",
    subline: "Tell us what you want and when. We will confirm before the visit.",
    body: "After you send this, we reply within [response time] to confirm, or to offer another time.",
    fields: {
      name: { label: "Name", placeholder: "Your name" },
      phone: { label: "Phone", placeholder: "+971 …" },
      email: { label: "Email", placeholder: "you@example.com" },
      treatment: { label: "Preferred treatment", placeholder: "Massage, facial, hammam, or tell us" },
      date: { label: "Preferred date", placeholder: "A date, or a few days that work" },
      message: { label: "Message, if you need one", placeholder: "Pressure, timing, or anything we should know" },
    },
    requiredNote: "Name, a phone or email, and a preferred time are enough. We need a way to reach you.",
    privacy: "We use this only to plan your visit.",
    submit: "Book a treatment",
    success: "Thank you. We have your request. We will write to you at the email you gave, or call, to confirm the time.",
    error: "Please check the marked fields and send again.",
  },
  talk: { headline: "Prefer to talk.", subline: "Write to us at info@ojasstudio.co." },
};
