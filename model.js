import mongoose from 'mongoose';

const wishlistItemSchema = new mongoose.Schema(
  {
    product: {
      type: mongoose.Schema.Types.ObjectId,
      required: [true, 'Product ID is required'],
    },

    name: {
      type: String,
      required: [true, 'Product name is required'],
    },

    image: {
      type: String,
      required: [true, 'Product image is required'],
    },

    price: {
      type: Number,
      required: [true, 'Product price is required'],
    },
  },
  {
    _id: false,
  },
);

const wishlistSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
      unique: true,
    },

    items: [wishlistItemSchema],
  },
  {
    timestamps: true,
  },
);

const Wishlist = mongoose.model('Wishlist', wishlistSchema);

export default Wishlist;
