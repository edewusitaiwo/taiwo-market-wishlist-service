import axios from 'axios';
import Wishlist from './model.js';
import catchAsync from './utils/catchAsync.js';

// --------------------------------------------------
// GET WISHLIST
// --------------------------------------------------

export const getWishlist = catchAsync(async (req, res) => {
  const wishlist = await Wishlist.findOne({
    user: req.user.id,
  });

  if (!wishlist || wishlist.items.length === 0) {
    return res.status(200).json({
      status: 'success',
      results: 0,
      data: {
        wishlist: [],
      },
    });
  }

  res.status(200).json({
    status: 'success',
    results: wishlist.items.length,
    data: {
      wishlist: wishlist.items,
    },
  });
});

export const addToWishlist = catchAsync(async (req, res) => {
  const { productId } = req.params;

  // -----------------------------------------
  // GET PRODUCT
  // -----------------------------------------

  let product;

  try {
    const response = await axios.get(
      ` ${process.env.PRODUCT_SERVICE_URL}/api/v1/products/${productId}`,
    );

    product = response.data.data.product;
  } catch (error) {
    return res.status(404).json({
      status: 'fail',
      message: 'Product not found',
    });
  }

  // -----------------------------------------
  // FIND USER WISHLIST
  // -----------------------------------------

  let wishlist = await Wishlist.findOne({
    user: req.user.id,
  });

  // -----------------------------------------
  // CHECK IF ALREADY IN WISHLIST
  // -----------------------------------------

  if (
    wishlist &&
    wishlist.items.some((item) => item.product.toString() === productId)
  ) {
    return res.status(400).json({
      status: 'fail',
      message: 'Product is already in your wishlist',
    });
  }

  // -----------------------------------------
  // WISHLIST DOES NOT EXIST
  // -----------------------------------------

  if (!wishlist) {
    wishlist = await Wishlist.create({
      user: req.user.id,

      items: [
        {
          product: product._id,
          name: product.name,
          image: product.images[0],
          price: product.price,
        },
      ],
    });
  }

  // -----------------------------------------
  // WISHLIST ALREADY EXISTS
  // -----------------------------------------
  else {
    wishlist.items.push({
      product: product._id,
      name: product.name,
      image: product.images[0],
      price: product.price,
    });

    await wishlist.save();
  }

  // -----------------------------------------
  // RESPONSE
  // -----------------------------------------

  res.status(201).json({
    status: 'success',
    message: 'Product added to wishlist',
    data: {
      wishlist: wishlist.items,
    },
  });
});

// --------------------------------------------------
// REMOVE PRODUCT
// --------------------------------------------------

export const removeFromWishlist = catchAsync(async (req, res) => {
  const { productId } = req.params;

  const wishlist = await Wishlist.findOne({
    user: req.user.id,
  });

  // No wishlist
  if (!wishlist) {
    return res.status(404).json({
      status: 'fail',
      message: 'Wishlist not found',
    });
  }

  // Check if product exists in wishlist
  const itemIndex = wishlist.items.findIndex(
    (item) => item.product.toString() === productId,
  );

  if (itemIndex === -1) {
    return res.status(404).json({
      status: 'fail',
      message: 'Product is not in your wishlist',
    });
  }

  // Remove the item
  wishlist.items.splice(itemIndex, 1);

  // If no items remain, delete wishlist
  if (wishlist.items.length === 0) {
    await Wishlist.findByIdAndDelete(wishlist._id);

    return res.status(200).json({
      status: 'success',
      results: 0,
      data: {
        wishlist: [],
      },
    });
  }

  await wishlist.save();

  res.status(200).json({
    status: 'success',
    results: wishlist.items.length,
    data: {
      wishlist: wishlist.items,
    },
  });
});

// --------------------------------------------------
// CLEAR WISHLIST
// --------------------------------------------------

export const clearWishlist = catchAsync(async (req, res) => {
  const wishlist = await Wishlist.findOneAndUpdate(
    {
      user: req.user.id,
    },
    {
      items: [],
    },
    {
      returnDocument: 'after',
    },
  );

  res.status(200).json({
    status: 'success',
    message: 'Wishlist cleared',
    results: 0,
    data: {
      wishlist: wishlist ? wishlist.items : [],
    },
  });
});
