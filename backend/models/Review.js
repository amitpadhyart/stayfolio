const mongoose = require('mongoose');

const reviewSchema = new mongoose.Schema(
  {
    listing: { type: mongoose.Schema.Types.ObjectId, ref: 'Listing', required: true },
    booking: { type: mongoose.Schema.Types.ObjectId, ref: 'Booking', required: true },
    author: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },

    ratings: {
      cleanliness: { type: Number, min: 1, max: 5, required: true },
      accuracy: { type: Number, min: 1, max: 5, required: true },
      communication: { type: Number, min: 1, max: 5, required: true },
      location: { type: Number, min: 1, max: 5, required: true },
      checkIn: { type: Number, min: 1, max: 5, required: true },
      value: { type: Number, min: 1, max: 5, required: true },
    },
    overallRating: { type: Number, min: 1, max: 5, required: true },

    comment: { type: String, required: true, maxlength: 2000 },
    hostReply: { type: String, maxlength: 1000, default: '' },
    hostRepliedAt: { type: Date },

    isFlagged: { type: Boolean, default: false },
    flagReason: { type: String, default: '' },
    isHidden: { type: Boolean, default: false },

    deletedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

reviewSchema.index({ listing: 1 });
reviewSchema.index({ author: 1 });
reviewSchema.index({ booking: 1 }, { unique: true });

reviewSchema.pre('save', function (next) {
  if (this.isModified('ratings') || this.isNew) {
    const r = this.ratings;
    this.overallRating =
      Math.round(
        ((r.cleanliness + r.accuracy + r.communication + r.location + r.checkIn + r.value) / 6) * 10
      ) / 10;
  }
  next();
});

// Recalculate listing rating stats after save/remove
reviewSchema.statics.recalcListingRatings = async function (listingId) {
  const Listing = mongoose.model('Listing');
  const stats = await this.aggregate([
    { $match: { listing: listingId, isHidden: false, deletedAt: null } },
    { $group: { _id: '$listing', avg: { $avg: '$overallRating' }, count: { $sum: 1 } } },
  ]);

  if (stats.length > 0) {
    await Listing.findByIdAndUpdate(listingId, {
      ratingsAverage: stats[0].avg,
      ratingsQuantity: stats[0].count,
    });
  } else {
    await Listing.findByIdAndUpdate(listingId, { ratingsAverage: 0, ratingsQuantity: 0 });
  }
};

reviewSchema.post('save', function () {
  this.constructor.recalcListingRatings(this.listing);
});

module.exports = mongoose.model('Review', reviewSchema);
