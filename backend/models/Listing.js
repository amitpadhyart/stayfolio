const mongoose = require('mongoose');
const slugify = require('slugify');

const listingSchema = new mongoose.Schema(
  {
    host: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },

    title: { type: String, required: [true, 'Title is required'], trim: true, maxlength: 100 },
    slug: { type: String, unique: true },
    description: { type: String, required: [true, 'Description is required'], maxlength: 3000 },

    propertyType: {
      type: String,
      enum: ['house', 'apartment', 'guesthouse', 'hotel', 'villa', 'cabin', 'loft', 'farm', 'treehouse', 'boat'],
      required: true,
    },
    roomType: {
      type: String,
      enum: ['entire_place', 'private_room', 'shared_room'],
      default: 'entire_place',
    },

    address: {
      street: { type: String, default: '' },
      city: { type: String, required: true },
      state: { type: String, default: '' },
      country: { type: String, required: true },
      zipCode: { type: String, default: '' },
    },
    location: {
      type: { type: String, enum: ['Point'], default: 'Point' },
      coordinates: { type: [Number], default: [0, 0] }, // [lng, lat]
    },

    images: [
      {
        url: { type: String, required: true },
        publicId: { type: String, required: true },
        caption: { type: String, default: '' },
      },
    ],

    pricePerNight: { type: Number, required: [true, 'Price is required'], min: 0 },
    cleaningFee: { type: Number, default: 0, min: 0 },
    serviceFeePercent: { type: Number, default: 12, min: 0 },
    currency: { type: String, default: 'USD' },

    maxGuests: { type: Number, required: true, min: 1 },
    bedrooms: { type: Number, required: true, min: 0 },
    beds: { type: Number, required: true, min: 1 },
    bathrooms: { type: Number, required: true, min: 0 },

    amenities: [
      {
        type: String,
        enum: [
          'wifi', 'kitchen', 'washer', 'dryer', 'air_conditioning', 'heating',
          'dedicated_workspace', 'tv', 'hair_dryer', 'iron', 'pool', 'hot_tub',
          'free_parking', 'ev_charger', 'crib', 'gym', 'bbq_grill', 'breakfast',
          'fireplace', 'smoke_alarm', 'carbon_monoxide_alarm', 'first_aid_kit',
        ],
      },
    ],

    houseRules: {
      checkInTime: { type: String, default: '15:00' },
      checkOutTime: { type: String, default: '11:00' },
      smokingAllowed: { type: Boolean, default: false },
      petsAllowed: { type: Boolean, default: false },
      partiesAllowed: { type: Boolean, default: false },
      additionalRules: { type: String, default: '', maxlength: 1000 },
    },

    cancellationPolicy: {
      type: String,
      enum: ['flexible', 'moderate', 'strict'],
      default: 'moderate',
    },

    instantBook: { type: Boolean, default: false },

    status: {
      type: String,
      enum: ['draft', 'pending_review', 'published', 'rejected', 'suspended'],
      default: 'published',
    },
    rejectionReason: { type: String, default: '' },

    ratingsAverage: { type: Number, default: 0, min: 0, max: 5, set: (v) => Math.round(v * 10) / 10 },
    ratingsQuantity: { type: Number, default: 0 },

    viewCount: { type: Number, default: 0 },
    bookingCount: { type: Number, default: 0 },

    unavailableDates: [{ type: Date }],

    isActive: { type: Boolean, default: true },
    deletedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

listingSchema.index({ 'address.city': 1 });
listingSchema.index({ 'address.country': 1 });
listingSchema.index({ location: '2dsphere' });
listingSchema.index({ pricePerNight: 1 });
listingSchema.index({ ratingsAverage: -1 });
listingSchema.index({ host: 1 });
listingSchema.index({ status: 1, deletedAt: 1 });
listingSchema.index({ title: 'text', description: 'text', 'address.city': 'text', 'address.country': 'text' });

listingSchema.pre('save', function (next) {
  if (this.isModified('title') || this.isNew) {
    this.slug = slugify(`${this.title}-${this._id}`, { lower: true, strict: true });
  }
  next();
});

listingSchema.methods.calculateTotalPrice = function (nights) {
  const base = this.pricePerNight * nights;
  const serviceFee = Math.round(base * (this.serviceFeePercent / 100));
  return {
    base,
    cleaningFee: this.cleaningFee,
    serviceFee,
    total: base + this.cleaningFee + serviceFee,
  };
};

module.exports = mongoose.model('Listing', listingSchema);
