const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const multer = require('multer');
const path = require('path');
const adminController = require('../controllers/adminController');
const checkRole = require('../middlewares/checkRole');

const upload = multer({
  storage: multer.diskStorage({
    destination: (req, file, cb) => {
      cb(null, 'temp/'); 
    },
    filename: (req, file, cb) => {
      const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
      cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
    }
  }),
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Only image files are allowed!'), false);
    }
  },
  limits: {
    fileSize: 5 * 1024 * 1024 
  }
});
router.get('/admin/users', checkRole(['admin']), adminController.getAllUsers);
router.put('/admin/users/:userId/role', checkRole(['admin']), adminController.updateUserRole);
router.put('/admin/users/:userId/status', checkRole(['admin']), adminController.toggleUserStatus);

router.post('/register', upload.single('photo'), authController.register);
router.post('/login', authController.login);

module.exports = router;