export interface User {
  _id: string;
  firstName: string;
  lastName: string;
  email: string;
  role: 'guest' | 'host' | 'admin';
  avatar: { url: string; publicId: string };
  bio: string;
  location: string;
  isVerified: boolean;
  isHost: boolean;
  isSuperhost: boolean;
  wishlist: string[];
  createdAt: string;
}

export interface ListingImage {
  url: string;
  publicId: string;
  caption?: string;
}

export interface Listing {
  _id: string;
  host:
    | Pick<User, '_id' | 'firstName' | 'lastName' | 'avatar' | 'isSuperhost'>
    | Pick<User, '_id' | 'firstName' | 'lastName' | 'avatar' | 'isSuperhost' | 'bio' | 'createdAt'>
    | string;
  title: string;
  slug: string;
  description: string;
  propertyType: string;
  roomType: string;
  address: { street?: string; city: string; state?: string; country: string; zipCode?: string };
  images: ListingImage[];
  pricePerNight: number;
  cleaningFee: number;
  serviceFeePercent: number;
  currency: string;
  maxGuests: number;
  bedrooms: number;
  beds: number;
  bathrooms: number;
  amenities: string[];
  houseRules?: {
    checkInTime: string;
    checkOutTime: string;
    smokingAllowed: boolean;
    petsAllowed: boolean;
    partiesAllowed: boolean;
    additionalRules: string;
  };
  cancellationPolicy?: 'flexible' | 'moderate' | 'strict';
  instantBook: boolean;
  status: string;
  ratingsAverage: number;
  ratingsQuantity: number;
  createdAt: string;
}

export interface Booking {
  _id: string;
  listing: Listing;
  guest: User;
  host: User;
  checkIn: string;
  checkOut: string;
  nights: number;
  guests: { adults: number; children: number; infants: number; pets: number };
  priceBreakdown: { base: number; cleaningFee: number; serviceFee: number; total: number };
  status: 'pending' | 'confirmed' | 'rejected' | 'cancelled_by_guest' | 'cancelled_by_host' | 'completed';
  createdAt: string;
}

export interface Review {
  _id: string;
  listing: string;
  author: Pick<User, '_id' | 'firstName' | 'avatar'>;
  ratings: {
    cleanliness: number;
    accuracy: number;
    communication: number;
    location: number;
    checkIn: number;
    value: number;
  };
  overallRating: number;
  comment: string;
  hostReply?: string;
  createdAt: string;
}

export interface PaginatedResponse<T> {
  status: string;
  results: number;
  pagination: { page: number; limit: number; total: number; totalPages: number };
  data: Record<string, T[]>;
}
