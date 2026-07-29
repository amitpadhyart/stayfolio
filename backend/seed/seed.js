const dotenv = require('dotenv');
dotenv.config();
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const User = require('../models/User');
const Listing = require('../models/Listing');
const Booking = require('../models/Booking');
const Review = require('../models/Review');

const unsplash = (id) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=1400&q=80`;

const HOSTS = [
  { firstName: 'Elena', lastName: 'Marchetti', email: 'elena.host@stayfolio.com', bio: 'Interior designer turned host. I renovate historic properties across Italy.', location: 'Florence, Italy' },
  { firstName: 'Marcus', lastName: 'Chen', email: 'marcus.host@stayfolio.com', bio: 'Architect and superhost with 6 years of hosting experience in the Bay Area.', location: 'San Francisco, USA' },
  { firstName: 'Amara', lastName: 'Okafor', email: 'amara.host@stayfolio.com', bio: 'Former hotel manager, now running a small collection of boutique stays.', location: 'Cape Town, South Africa' },
  { firstName: 'Yuki', lastName: 'Tanaka', email: 'yuki.host@stayfolio.com', bio: 'I love sharing traditional Japanese hospitality with travelers from around the world.', location: 'Kyoto, Japan' },
];

const GUESTS = [
  { firstName: 'Sofia', lastName: 'Ramirez', email: 'sofia@example.com' },
  { firstName: 'James', lastName: 'Whitfield', email: 'james@example.com' },
  { firstName: 'Priya', lastName: 'Nair', email: 'priya@example.com' },
  { firstName: 'Tom', lastName: 'Becker', email: 'tom@example.com' },
];

const ADMIN = { firstName: 'Admin', lastName: 'User', email: 'admin@stayfolio.com' };

const LISTINGS = [
  {
    title: 'Sunlit Loft Overlooking the Arno River',
    description: 'A beautifully restored 19th-century loft in the heart of Florence, with soaring ceilings, original terracotta floors, and a private balcony overlooking the Arno. Walk to the Uffizi in 8 minutes.',
    propertyType: 'loft', roomType: 'entire_place',
    address: { city: 'Florence', country: 'Italy', street: 'Via dei Bardi 12' },
    location: { coordinates: [11.2558, 43.7696] },
    images: [unsplash('photo-1522708323590-d24dbb6b0267'), unsplash('photo-1560448204-e02f11c3d0e2'), unsplash('photo-1502672260266-1c1ef2d93688')].map((url, i) => ({ url, publicId: `seed-florence-${i}` })),
    pricePerNight: 185, cleaningFee: 45, maxGuests: 4, bedrooms: 2, beds: 2, bathrooms: 1,
    amenities: ['wifi', 'kitchen', 'air_conditioning', 'washer', 'dedicated_workspace', 'tv', 'smoke_alarm'],
    instantBook: true,
  },
  {
    title: 'Modern Hillside Retreat with Bay Views',
    description: 'Floor-to-ceiling windows frame panoramic views of the San Francisco Bay from this architect-designed home. Minimalist interiors, a chef\'s kitchen, and a heated infinity pool.',
    propertyType: 'house', roomType: 'entire_place',
    address: { city: 'San Francisco', country: 'USA', street: 'Twin Peaks Blvd' },
    location: { coordinates: [-122.4477, 37.7544] },
    images: [unsplash('photo-1613490493576-7fde63acd811'), unsplash('photo-1600596542815-ffad4c1539a9'), unsplash('photo-1600607687939-ce8a6c25118c')].map((url, i) => ({ url, publicId: `seed-sf-${i}` })),
    pricePerNight: 420, cleaningFee: 90, maxGuests: 8, bedrooms: 4, beds: 5, bathrooms: 3,
    amenities: ['wifi', 'kitchen', 'pool', 'hot_tub', 'free_parking', 'gym', 'fireplace', 'tv'],
    instantBook: false,
  },
  {
    title: 'Cape Malay Garden Cottage',
    description: 'A colorful, character-filled cottage tucked into a lush garden in the Bo-Kaap. Steps from Table Mountain hiking trails and the vibrant Cape Town food scene.',
    propertyType: 'guesthouse', roomType: 'entire_place',
    address: { city: 'Cape Town', country: 'South Africa', street: 'Chiappini Street' },
    location: { coordinates: [18.4149, -33.9188] },
    images: [unsplash('photo-1600585154340-be6161a56a0c'), unsplash('photo-1591825729269-caeb344f6df2'), unsplash('photo-1584622650111-993a426fbf0a')].map((url, i) => ({ url, publicId: `seed-capetown-${i}` })),
    pricePerNight: 95, cleaningFee: 25, maxGuests: 3, bedrooms: 1, beds: 2, bathrooms: 1,
    amenities: ['wifi', 'kitchen', 'breakfast', 'free_parking', 'smoke_alarm', 'carbon_monoxide_alarm'],
    instantBook: true,
  },
  {
    title: 'Traditional Machiya Townhouse',
    description: 'Stay in a lovingly restored machiya just minutes from Gion. Tatami rooms, a private tsuboniwa courtyard garden, and futon bedding for an authentic Kyoto experience.',
    propertyType: 'house', roomType: 'entire_place',
    address: { city: 'Kyoto', country: 'Japan', street: 'Higashiyama Ward' },
    location: { coordinates: [135.7681, 35.0116] },
    images: [unsplash('photo-1493976040374-85c8e12f0c0e'), unsplash('photo-1545569341-9eb8b30979d9'), unsplash('photo-1545558014-8692077e9b5c')].map((url, i) => ({ url, publicId: `seed-kyoto-${i}` })),
    pricePerNight: 165, cleaningFee: 35, maxGuests: 4, bedrooms: 2, beds: 2, bathrooms: 1,
    amenities: ['wifi', 'kitchen', 'heating', 'washer', 'first_aid_kit'],
    instantBook: false,
  },
  {
    title: 'Renaissance Palazzo Suite',
    description: 'An elegant suite inside a 16th-century palazzo near the Ponte Vecchio, featuring frescoed ceilings, antique furnishings, and modern comforts throughout.',
    propertyType: 'apartment', roomType: 'entire_place',
    address: { city: 'Florence', country: 'Italy', street: 'Via de\' Guicciardini' },
    location: { coordinates: [11.2531, 43.7677] },
    images: [unsplash('photo-1560185127-6ed189bf02f4'), unsplash('photo-1512918728675-ed5a9ecdebfd'), unsplash('photo-1595526114035-0d45ed16cfbf')].map((url, i) => ({ url, publicId: `seed-florence2-${i}` })),
    pricePerNight: 260, cleaningFee: 50, maxGuests: 3, bedrooms: 1, beds: 1, bathrooms: 1,
    amenities: ['wifi', 'kitchen', 'air_conditioning', 'tv', 'iron', 'hair_dryer'],
    instantBook: true,
  },
  {
    title: 'Mission District Industrial Loft',
    description: 'Exposed brick, steel beams, and curated vintage furniture define this converted warehouse loft in the heart of the Mission, surrounded by the city\'s best taquerias and murals.',
    propertyType: 'loft', roomType: 'entire_place',
    address: { city: 'San Francisco', country: 'USA', street: 'Valencia Street' },
    location: { coordinates: [-122.4212, 37.7599] },
    images: [unsplash('photo-1493809842364-78817add7ffb'), unsplash('photo-1524758631624-e2822e304c36'), unsplash('photo-1502005229762-cf1b2da7c5d6')].map((url, i) => ({ url, publicId: `seed-mission-${i}` })),
    pricePerNight: 210, cleaningFee: 55, maxGuests: 5, bedrooms: 2, beds: 3, bathrooms: 2,
    amenities: ['wifi', 'kitchen', 'washer', 'dryer', 'dedicated_workspace', 'tv'],
    instantBook: false,
  },
];

const REVIEW_COMMENTS = [
  'Absolutely stunning stay — every detail was thoughtfully considered. We\'d return in a heartbeat.',
  'The host was incredibly responsive and the space was even better than the photos showed.',
  'Perfect location, spotless space, and such a peaceful atmosphere. Highly recommend.',
  'A truly memorable trip. Check-in was seamless and the neighborhood was fantastic.',
  'Beautiful home with thoughtful touches everywhere. Would happily book again.',
];

async function seed() {
  await connectDB();
  console.log('Clearing existing data...');
  await Promise.all([User.deleteMany({}), Listing.deleteMany({}), Booking.deleteMany({}), Review.deleteMany({})]);

  console.log('Creating users...');
  const admin = await User.create({ ...ADMIN, password: 'Password123!', role: 'admin', isVerified: true });

  const hosts = await Promise.all(
    HOSTS.map((h) =>
      User.create({ ...h, password: 'Password123!', role: 'host', isHost: true, isVerified: true, isSuperhost: true })
    )
  );

  const guests = await Promise.all(
    GUESTS.map((g) => User.create({ ...g, password: 'Password123!', role: 'guest', isVerified: true }))
  );

  console.log('Creating listings...');
  const listings = [];
  for (let i = 0; i < LISTINGS.length; i++) {
    const host = hosts[i % hosts.length];
    const listing = await Listing.create({ ...LISTINGS[i], host: host._id, status: 'published' });
    listings.push(listing);
  }

  // A couple of listings pending review, for admin panel demo
  await Listing.create({
    ...LISTINGS[0],
    title: 'New Riverside Studio (Pending Review)',
    host: hosts[0]._id,
    status: 'pending_review',
    images: LISTINGS[0].images.map((img, i) => ({ ...img, publicId: `seed-pending-${i}` })),
  });

  console.log('Creating bookings and reviews...');
  const today = new Date();
  for (let i = 0; i < listings.length; i++) {
    const listing = listings[i];
    const guest = guests[i % guests.length];

    // Past completed booking with review
    const pastCheckIn = new Date(today);
    pastCheckIn.setDate(pastCheckIn.getDate() - (30 + i * 5));
    const pastCheckOut = new Date(pastCheckIn);
    pastCheckOut.setDate(pastCheckOut.getDate() + 4);

    const nights = 4;
    const priceBreakdown = listing.calculateTotalPrice(nights);

    const pastBooking = await Booking.create({
      listing: listing._id,
      guest: guest._id,
      host: listing.host,
      checkIn: pastCheckIn,
      checkOut: pastCheckOut,
      nights,
      guests: { adults: 2, children: 0, infants: 0, pets: 0 },
      priceBreakdown,
      currency: listing.currency,
      status: 'completed',
      paymentStatus: 'paid',
      confirmedAt: pastCheckIn,
      reviewed: true,
    });

    await Review.create({
      listing: listing._id,
      booking: pastBooking._id,
      author: guest._id,
      ratings: { cleanliness: 5, accuracy: 4, communication: 5, location: 5, checkIn: 5, value: 4 },
      comment: REVIEW_COMMENTS[i % REVIEW_COMMENTS.length],
    });

    // Upcoming pending booking
    const futureCheckIn = new Date(today);
    futureCheckIn.setDate(futureCheckIn.getDate() + 14 + i * 3);
    const futureCheckOut = new Date(futureCheckIn);
    futureCheckOut.setDate(futureCheckOut.getDate() + 3);

    await Booking.create({
      listing: listing._id,
      guest: guests[(i + 1) % guests.length]._id,
      host: listing.host,
      checkIn: futureCheckIn,
      checkOut: futureCheckOut,
      nights: 3,
      guests: { adults: 1, children: 0, infants: 0, pets: 0 },
      priceBreakdown: listing.calculateTotalPrice(3),
      currency: listing.currency,
      status: listing.instantBook ? 'confirmed' : 'pending',
      guestMessage: 'Looking forward to our stay! Is early check-in possible?',
    });

    listing.bookingCount = 2;
    await listing.save();
  }

  console.log('✅ Seed complete!');
  console.log(`Admin login: ${ADMIN.email} / Password123!`);
  console.log(`Host login:  ${HOSTS[0].email} / Password123!`);
  console.log(`Guest login: ${GUESTS[0].email} / Password123!`);

  await mongoose.disconnect();
  process.exit(0);
}

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});
