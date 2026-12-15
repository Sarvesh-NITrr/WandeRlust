import mongoose from "mongoose";
const { Schema } = mongoose;
import Review from "./review.model.js";

const listingSchema = new Schema({
  title: { type: String, required: true },
  description: String,
  image: {
    url: { type: String, required: true },
    fileId: { type: String, required: true },
  },
  price: { type: Number, required: true },
  location: { type: String, required: true },
  country: { type: String, required: true },
  owner: {
    type: Schema.Types.ObjectId,
    ref: "User",
  },
  reviews: [
    {
      type: Schema.Types.ObjectId,
      ref: "Review",
    },
  ],
});

// listingSchema.post("findOneAndDelete", async (listing) => {
//   if (listing) {
//     await Review.deleteMany({ _id: { $in: listing.reviews } });
//   }
// });

const Listing = mongoose.model("Listing", listingSchema);

export default Listing;
