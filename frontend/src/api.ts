import axios from 'axios';
import { addDays, BOOKING_WINDOW_DAYS, nowIST, type Category, type SalonSummary } from '@/lib/format';

const configuredOrigin = (import.meta.env.VITE_API_ORIGIN ?? '').replace(/\/+$/, '');
const DEFAULT_PROD_API_ORIGIN = 'https://trendyface.brightcodeapp.com';
export const API_ORIGIN =
  configuredOrigin ||
  (import.meta.env.PROD &&
  typeof window !== 'undefined' &&
  window.location.origin !== DEFAULT_PROD_API_ORIGIN &&
  !['127.0.0.1', 'localhost'].includes(window.location.hostname)
    ? DEFAULT_PROD_API_ORIGIN
    : '');

export const http = axios.create({
  baseURL: API_ORIGIN,
  withCredentials: true,
  headers: { Accept: 'application/json' },
});

export type Salon = {
  id: number;
  slug: string;
  name: string;
  category: Category;
  address: string;
  lat: number;
  lng: number;
  photos: string[];
  about: string;
  openMin: number;
  closeMin: number;
};

export type Service = {
  id: number;
  salonId: number;
  group: string;
  name: string;
  description: string;
  durationMin: number;
  price: number;
};

export type Associate = {
  id: number;
  salonId: number;
  name: string;
  speciality: string;
};

export type Review = {
  id: number;
  salonId: number;
  bookingId: number | null;
  author: string;
  rating: number;
  comment: string;
  createdAt: string;
};

export type Coupon = {
  code: string;
  description: string;
  kind: 'percent' | 'flat';
  value: number;
  minAmount: number;
  maxDiscount: number | null;
};

export type Customer = {
  id: number;
  name: string;
  phone: string;
  email: string;
};

export type BookingLine = {
  id: number;
  name: string;
  price: number;
  durationMin: number;
};

export type Booking = {
  id: number;
  code: string;
  customerId: number;
  salonId: number;
  associateId: number;
  associateChosen: boolean;
  date: string;
  startMin: number;
  durationMin: number;
  lines: BookingLine[];
  subtotal: number;
  discount: number;
  total: number;
  couponCode: string | null;
  paymentRef: string;
  createdAt: string;
};

export type OrderPayload = {
  salonId: number;
  serviceIds: number[];
  associateId: number | null;
  date: string;
  startMin: number;
  couponCode: string | null;
};

type PaymentOrder = {
  orderId: string;
  customerId: number;
  payload: OrderPayload;
  amount: number;
  mode: 'test';
  bookingCode: string | null;
  createdAt: string;
};

type ContactMessage = {
  id: number;
  name: string;
  email: string;
  message: string;
  createdAt: string;
};

type Store = {
  customers: Customer[];
  salons: Salon[];
  services: Service[];
  associates: Associate[];
  reviews: Review[];
  coupons: Coupon[];
  bookings: Booking[];
  paymentOrders: PaymentOrder[];
  contactMessages: ContactMessage[];
  nextId: number;
};

export type FormResult = { ok?: boolean; message?: string };
export type Slot = { start: number; available: boolean; free: number[] };

const STORAGE_KEY = 'tf-static-store-v1';
const p = (id: number) => `/photos/p${id}.jpg`;

const SALONS: [string, string, Category, string, number, number, number[]][] = [
  ['indiranagar', 'TrendyFace Indiranagar', 'Signature', '100 Feet Road, HAL 2nd Stage, Indiranagar, Bengaluru 560038', 12.9698, 77.641, [7195809, 3993320, 7195812]],
  ['domlur', 'TrendyFace Domlur', 'Xpress', '2nd Stage Service Road, Domlur, Bengaluru 560071', 12.961, 77.6387, [7750124, 5368626, 7750108]],
  ['ulsoor', 'TrendyFace Ulsoor', 'Premium', 'Kensington Road, Halasuru, Bengaluru 560008', 12.9817, 77.6225, [7750114, 3992879, 7195811]],
  ['mg-road', 'TrendyFace MG Road', 'Prestige', 'Mahatma Gandhi Road, Ashok Nagar, Bengaluru 560001', 12.9752, 77.6068, [13068377, 3993320, 13068379]],
  ['koramangala', 'TrendyFace Koramangala', 'Premium', '80 Feet Road, 4th Block, Koramangala, Bengaluru 560034', 12.9345, 77.6266, [13068358, 5368626, 7750137]],
  ['jayanagar', 'TrendyFace Jayanagar', 'Signature', '11th Main Road, 4th Block, Jayanagar, Bengaluru 560011', 12.9293, 77.5824, [7195812, 3992879, 7195809]],
  ['hsr-layout', 'TrendyFace HSR Layout', 'Xpress', '27th Main Road, Sector 1, HSR Layout, Bengaluru 560102', 12.9121, 77.6446, [7750108, 3993320, 7750124]],
  ['hebbal', 'TrendyFace Hebbal', 'Premium', 'Outer Ring Road, Hebbal, Bengaluru 560024', 13.0358, 77.597, [7750137, 5368626, 7750114]],
  ['whitefield', 'TrendyFace Whitefield', 'Prestige', 'ITPL Main Road, Whitefield, Bengaluru 560066', 12.9855, 77.7363, [13068379, 3992879, 13068358]],
  ['yelahanka', 'TrendyFace Yelahanka', 'Xpress', 'Major Sandeep Unnikrishnan Road, Yelahanka, Bengaluru 560064', 13.1007, 77.5963, [7195811, 3993320, 7750108]],
];

const MENU: [string, string, string, number, number][] = [
  ['Hair', 'Precision Cut & Finish', 'Consultation, wash, tailored cut and blow-dry.', 45, 850],
  ['Hair', 'Blow-dry Styling', 'Cleanse and a smooth or voluminous finish.', 30, 600],
  ['Hair', 'Global Colour', 'Single-tone colour from root to tip with gloss.', 90, 3200],
  ['Hair', 'Herbal Hair Spa', 'Scalp massage, neem-infused mask and steam.', 60, 1400],
  ['Skin', 'Rose Petal Facial', 'Cleanse, exfoliation, rose mask and massage.', 60, 1800],
  ['Skin', 'Turmeric Glow Ritual', 'Turmeric and saffron mask with face massage.', 45, 1500],
  ['Hands & Feet', 'Classic Manicure', 'Shaping, cuticle care, massage and polish.', 45, 700],
  ['Hands & Feet', 'Spa Pedicure', 'Soak, scrub, massage and polish.', 60, 950],
];

const PEOPLE = [
  ['Meera Nair', 'Colour & styling'],
  ['Arjun Shetty', 'Precision cutting'],
  ['Farah Khan', 'Skin rituals'],
  ['Divya Iyer', 'Hair & scalp care'],
  ['Rohan Das', 'Styling'],
  ['Sneha Kulkarni', 'Hands, feet & skin'],
];

const REVIEWS = [
  ['Kavya S.', 5, 'Calm, spotless and exactly on time. My cut has held its shape for weeks.'],
  ['Priya M.', 5, 'The facial was thorough and unhurried. Every step was explained.'],
  ['Nikhil R.', 4, 'Good consultation before the cut. Slight wait at reception.'],
  ['Aisha T.', 5, 'Lovely colour result, and the associate listened carefully.'],
  ['Sanjana V.', 4, 'Comfortable space and a relaxing hair spa.'],
] as const;

function buildInitialStore(): Store {
  const nowIso = new Date().toISOString();
  const factor: Record<Category, number> = { Xpress: 0.8, Premium: 1, Prestige: 1.3, Signature: 1.55 };
  let nextId = 1;
  const id = () => nextId++;

  const store: Store = {
    customers: [{ id: id(), name: 'Ananya Rao', phone: '9876543210', email: 'ananya.rao@example.com' }],
    coupons: [
      { code: 'TFWELCOME', description: '10% off, up to ₹300, on services of ₹1,000 or more', kind: 'percent', value: 10, minAmount: 1000, maxDiscount: 300 },
      { code: 'TF250', description: '₹250 off on services of ₹2,500 or more', kind: 'flat', value: 250, minAmount: 2500, maxDiscount: null },
    ],
    salons: [],
    services: [],
    associates: [],
    reviews: [],
    bookings: [],
    paymentOrders: [],
    contactMessages: [],
    nextId,
  };

  for (const [i, [slug, name, category, address, lat, lng, photos]] of SALONS.entries()) {
    const salon: Salon = {
      id: id(),
      slug,
      name,
      category,
      address,
      lat,
      lng,
      photos: photos.map(p),
      about: `A TrendyFace ${category} salon offering hair, skin, and hand and foot care. Choose a TF Associate or let the salon assign one for your appointment.`,
      openMin: 10 * 60,
      closeMin: 20 * 60,
    };
    store.salons.push(salon);

    const menu = category === 'Xpress' ? MENU.filter((m) => m[1] !== 'Global Colour') : MENU;
    const svc = menu.map(([group, n, description, durationMin, price]) => ({
      id: id(),
      salonId: salon.id,
      group,
      name: n,
      description,
      durationMin,
      price: Math.round((price * factor[category]) / 50) * 50,
    }));
    store.services.push(...svc);

    const team = [0, 1, 2].map((k) => {
      const [n, speciality] = PEOPLE[(i + k * 2) % PEOPLE.length];
      return { id: id(), salonId: salon.id, name: n, speciality };
    });
    store.associates.push(...team);

    for (const k of [0, 1, 2]) {
      const [author, rating, comment] = REVIEWS[(i + k) % REVIEWS.length];
      store.reviews.push({ id: id(), salonId: salon.id, bookingId: null, author, rating, comment, createdAt: nowIso });
    }

    if (i === 0 || i === 2) {
      const chosen = [svc[0], svc[svc.length - 4]];
      const subtotal = chosen.reduce((a, s) => a + s.price, 0);
      store.bookings.push({
        id: id(),
        code: i === 0 ? 'TF-SAMPLE-7K2Q' : 'TF-SAMPLE-3M9D',
        customerId: store.customers[0].id,
        salonId: salon.id,
        associateId: team[0].id,
        associateChosen: true,
        date: addDays(nowIST().date, i === 0 ? -12 : -41),
        startMin: 11 * 60,
        durationMin: chosen.reduce((a, s) => a + s.durationMin, 0),
        lines: chosen.map(({ id: sid, name: sname, price, durationMin }) => ({ id: sid, name: sname, price, durationMin })),
        subtotal,
        discount: 0,
        total: subtotal,
        couponCode: null,
        paymentRef: 'sample',
        createdAt: nowIso,
      });
    }
  }

  store.nextId = nextId;
  return store;
}

let memoryStore: Store | null = null;

function getStore(): Store {
  if (memoryStore) return memoryStore;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      memoryStore = JSON.parse(raw) as Store;
      return memoryStore;
    }
  } catch {
    // Ignore storage access errors.
  }
  memoryStore = buildInitialStore();
  return memoryStore;
}

function persist(store: Store) {
  memoryStore = store;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
  } catch {
    // Ignore storage quota errors.
  }
}

function salonBusy(associateId: number, date: string, hour: number) {
  let h = 2166136261;
  for (const c of `${associateId}|${date}|${hour}`) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return (h >>> 0) % 100 < 34;
}

function freeAssociates(ids: number[], booked: Booking[], date: string, start: number, duration: number) {
  return ids.filter((aid) => {
    for (let h = Math.floor(start / 60); h * 60 < start + duration; h++) if (salonBusy(aid, date, h)) return false;
    return !booked.some((b) => b.associateId === aid && start < b.startMin + b.durationMin && b.startMin < start + duration);
  });
}

function ratingMap(store: Store) {
  const map = new Map<number, { rating: number; count: number }>();
  for (const r of store.reviews) {
    const m = map.get(r.salonId) ?? { rating: 0, count: 0 };
    m.rating = (m.rating * m.count + r.rating) / (m.count + 1);
    m.count++;
    map.set(r.salonId, m);
  }
  return map;
}

function randomHex(len: number) {
  const bytes = new Uint8Array(Math.ceil(len / 2));
  crypto.getRandomValues(bytes);
  return [...bytes].map((b) => b.toString(16).padStart(2, '0')).join('').slice(0, len);
}

const emailOk = (e: string) => /^\S+@\S+\.\S+$/.test(e);

export function getDaySlots(salonId: number, date: string, duration: number, associateId: number | null): Slot[] {
  const store = getStore();
  const salon = store.salons.find((s) => s.id === salonId);
  if (!salon) return [];
  const today = nowIST();
  const inWindow = date >= today.date && date <= addDays(today.date, BOOKING_WINDOW_DAYS);
  const team = store.associates.filter((a) => a.salonId === salon.id).map((a) => a.id);
  const booked = store.bookings.filter((b) => b.salonId === salon.id && b.date === date);
  const pool = associateId ? team.filter((i) => i === associateId) : team;
  const out: Slot[] = [];
  for (let start = salon.openMin; start + duration <= salon.closeMin; start += 30) {
    const past = date === today.date && start <= today.min;
    const free = !inWindow || past ? [] : freeAssociates(pool, booked, date, start, duration);
    out.push({ start, available: free.length > 0, free });
  }
  return out;
}

export function listAllSalons(): SalonSummary[] {
  const store = getStore();
  const ratings = ratingMap(store);
  const today = nowIST().date;
  return [...store.salons]
    .sort((a, b) => a.id - b.id)
    .map((s) => {
      const mine = store.services.filter((v) => v.salonId === s.id).sort((a, b) => a.id - b.id);
      let slotDate: string | null = null;
      let open: number[] = [];
      for (let i = 0; i < 4 && !open.length; i++) {
        const d = addDays(today, i);
        open = getDaySlots(s.id, d, 30, null).filter((x) => x.available).map((x) => x.start);
        if (open.length) slotDate = d;
      }
      return {
        id: s.id,
        slug: s.slug,
        name: s.name,
        category: s.category,
        address: s.address,
        lat: s.lat,
        lng: s.lng,
        photos: s.photos,
        distance: 0,
        rating: ratings.get(s.id)?.rating ?? 0,
        reviewCount: ratings.get(s.id)?.count ?? 0,
        services: mine.map((v) => v.name),
        fromPrice: Math.min(...mine.map((v) => v.price)),
        slotDate,
        slots: open.slice(0, 4),
      };
    });
}

export function getSalonsRaw(): Salon[] {
  return [...getStore().salons].sort((a, b) => a.id - b.id);
}

export function getSalonBySlug(slug: string) {
  const store = getStore();
  const salon = store.salons.find((s) => s.slug === slug);
  if (!salon) return null;
  const services = store.services.filter((s) => s.salonId === salon.id).sort((a, b) => a.id - b.id);
  const associates = store.associates.filter((a) => a.salonId === salon.id).sort((a, b) => a.id - b.id);
  const reviews = store.reviews
    .filter((r) => r.salonId === salon.id)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt) || b.id - a.id);
  const rating = reviews.length ? reviews.reduce((a, r) => a + r.rating, 0) / reviews.length : 0;
  return { salon, services, associates, reviews, rating };
}

export function getCoupons(): Coupon[] {
  return [...getStore().coupons];
}

export function getCurrentCustomer(): Customer {
  return { ...getStore().customers[0] };
}

export function getCustomerBookings() {
  const store = getStore();
  const me = store.customers[0];
  const now = nowIST();
  return store.bookings
    .filter((b) => b.customerId === me.id)
    .sort((a, b) => b.date.localeCompare(a.date) || b.startMin - a.startMin)
    .map((booking) => ({
      booking,
      salon: store.salons.find((s) => s.id === booking.salonId)!,
      associate: store.associates.find((a) => a.id === booking.associateId)?.name ?? 'TF Associate',
      review: store.reviews.find((r) => r.bookingId === booking.id) ?? null,
      completed: booking.date < now.date || (booking.date === now.date && booking.startMin + booking.durationMin <= now.min),
    }));
}

export function priceOrder(payload: OrderPayload) {
  const store = getStore();
  const salon = store.salons.find((s) => s.id === payload.salonId);
  if (!salon) throw new Error('Salon not found.');
  const lines = store.services.filter((s) => s.salonId === salon.id && payload.serviceIds.includes(s.id));
  if (!lines.length) throw new Error('Select at least one service.');
  const subtotal = lines.reduce((a, s) => a + s.price, 0);
  const duration = lines.reduce((a, s) => a + s.durationMin, 0);
  let discount = 0;
  let couponCode: string | null = null;
  if (payload.couponCode) {
    const code = payload.couponCode.trim().toUpperCase();
    const c = store.coupons.find((x) => x.code === code);
    if (!c) throw new Error('That coupon code is not valid.');
    if (subtotal < c.minAmount) throw new Error(`This coupon needs services of at least ₹${c.minAmount.toLocaleString('en-IN')}.`);
    discount = c.kind === 'flat' ? c.value : Math.round((subtotal * c.value) / 100);
    if (c.maxDiscount) discount = Math.min(discount, c.maxDiscount);
    couponCode = c.code;
  }
  return {
    salon,
    lines: lines.map(({ id, name, price, durationMin }) => ({ id, name, price, durationMin })),
    subtotal,
    discount,
    total: subtotal - discount,
    duration,
    couponCode,
  };
}

export function applyCoupon(salonId: number, serviceIds: number[], code: string) {
  const priced = priceOrder({
    salonId,
    serviceIds,
    associateId: null,
    date: '',
    startMin: 0,
    couponCode: code.trim().toUpperCase() || null,
  });
  return { code: priced.couponCode!, discount: priced.discount };
}

export function createTestOrder(payload: OrderPayload) {
  const store = getStore();
  const me = store.customers[0];
  const priced = priceOrder(payload);
  const slots = getDaySlots(priced.salon.id, payload.date, priced.duration, payload.associateId);
  if (!slots.some((s) => s.start === payload.startMin && s.available)) {
    throw new Error('That time is no longer available. Please choose another slot.');
  }
  const orderId = 'tfo_' + randomHex(18);
  store.paymentOrders.push({
    orderId,
    customerId: me.id,
    payload,
    amount: priced.total,
    mode: 'test',
    bookingCode: null,
    createdAt: new Date().toISOString(),
  });
  persist(store);
  return { orderId, mode: 'test' as const };
}

export function verifyTestOrder(orderId: string) {
  const store = getStore();
  const me = store.customers[0];
  const order = store.paymentOrders.find((o) => o.orderId === orderId);
  if (!order || order.customerId !== me.id) throw new Error('Payment order not found.');
  if (order.bookingCode) return { bookingCode: order.bookingCode };
  const { payload } = order;
  const priced = priceOrder(payload);
  const slot = getDaySlots(priced.salon.id, payload.date, priced.duration, payload.associateId).find((s) => s.start === payload.startMin);
  if (!slot?.available) {
    throw new Error(`This time was taken before payment completed. Please contact the salon quoting order ${order.orderId}.`);
  }
  const code = `TF-${payload.date.slice(2).replaceAll('-', '')}-${randomHex(6).toUpperCase()}`;
  store.bookings.push({
    id: store.nextId++,
    code,
    customerId: me.id,
    salonId: payload.salonId,
    associateId: payload.associateId ?? slot.free[0],
    associateChosen: Boolean(payload.associateId),
    date: payload.date,
    startMin: payload.startMin,
    durationMin: priced.duration,
    lines: priced.lines,
    subtotal: priced.subtotal,
    discount: priced.subtotal - order.amount,
    total: order.amount,
    couponCode: priced.couponCode,
    paymentRef: 'test',
    createdAt: new Date().toISOString(),
  });
  order.bookingCode = code;
  persist(store);
  return { bookingCode: code };
}

export function saveProfile(input: { name: string; phone: string; email: string }): FormResult {
  const name = input.name.trim().slice(0, 80);
  const phone = input.phone.replace(/\s/g, '');
  const email = input.email.trim().slice(0, 120);
  if (name.length < 2) return { message: 'Please enter your name.' };
  if (!/^[6-9]\d{9}$/.test(phone)) return { message: 'Enter a 10-digit Indian mobile number.' };
  if (!emailOk(email)) return { message: 'Enter a valid email address.' };
  const store = getStore();
  Object.assign(store.customers[0], { name, phone, email });
  persist(store);
  return { ok: true, message: 'Your profile has been saved.' };
}

export function submitReview(input: { bookingId: number; rating: number; comment: string }): FormResult {
  const rating = Number(input.rating);
  const comment = input.comment.trim().slice(0, 600);
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) return { message: 'Choose a star rating.' };
  if (comment.length < 3) return { message: 'Add a few words about your visit.' };
  const row = getCustomerBookings().find((r) => r.booking.id === input.bookingId);
  if (!row || !row.completed) return { message: 'Reviews open once the service is complete.' };
  const store = getStore();
  if (!store.reviews.some((r) => r.bookingId === input.bookingId)) {
    const me = store.customers[0];
    const [first, last] = me.name.split(' ');
    store.reviews.push({
      id: store.nextId++,
      salonId: row.salon.id,
      bookingId: input.bookingId,
      rating,
      comment,
      author: last ? `${first} ${last[0]}.` : first,
      createdAt: new Date().toISOString(),
    });
    persist(store);
  }
  return { ok: true, message: 'Thank you. Your review is published.' };
}

export function sendMessage(input: { name: string; email: string; message: string }): FormResult {
  const name = input.name.trim().slice(0, 80);
  const email = input.email.trim().slice(0, 120);
  const message = input.message.trim().slice(0, 2000);
  if (name.length < 2 || !emailOk(email) || message.length < 10) {
    return { message: 'Please add your name, a valid email and a message of at least 10 characters.' };
  }
  const store = getStore();
  store.contactMessages.push({ id: store.nextId++, name, email, message, createdAt: new Date().toISOString() });
  persist(store);
  return { ok: true, message: 'Your message has been received. Thank you for writing to TrendyFace.' };
}
