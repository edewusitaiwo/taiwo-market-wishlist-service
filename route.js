import express from 'express';
import { protect } from './middelware.js';
import {
  addToWishlist,
  clearWishlist,
  getWishlist,
  removeFromWishlist,
} from './controller.js';

const router = express.Router();

router.use(protect);

router.route('/').get(getWishlist).delete(clearWishlist);

router.route('/:productId').post(addToWishlist).delete(removeFromWishlist);

export default router;
