const express = require('express');
const userController = require('../controllers/userController');
const { protect } = require('../middleware/auth');
const upload = require('../middleware/upload');

const router = express.Router();

router.get('/profile/:id', userController.getPublicProfile);

router.use(protect);

router.patch('/me', userController.updateMe);
router.delete('/me', userController.deleteMe);
router.post('/me/avatar', upload.single('avatar'), userController.uploadAvatar);
router.post('/me/become-host', userController.becomeHost);

router.get('/wishlist', userController.getWishlist);
router.post('/wishlist/:listingId', userController.toggleWishlist);

module.exports = router;
