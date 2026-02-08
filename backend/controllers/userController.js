const User = require('../models/User');
const jwt = require('jsonwebtoken');
const path = require('path');
const fs = require('fs');
const bcrypt = require('bcryptjs');

const getProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    const { password, ...userResponse } = user;
    
    res.json(userResponse);
  } catch (error) {
    console.error('Error fetching profile:', error);
    res.status(500).json({ 
      message: error.message || 'Server error fetching profile',
      code: error.code || 'INTERNAL_ERROR'
    });
  }
};

const updateProfile = async (req, res) => {
  let tempFilePath = req.file?.path;
  
  try {
    const { 
      firstName, 
      lastName, 
      email, 
      phone, 
      bio, 
      role,
      currentPassword,
      newPassword
    } = req.body;
    
    const photo = req.file;
    const userId = req.user.id;

    const existingUser = await User.findById(userId);
    if (!existingUser) {
      return res.status(404).json({ message: 'User not found' });
    }

    const updateData = {
      first_name: firstName || existingUser.first_name,
      last_name: lastName || existingUser.last_name,
      email: email || existingUser.email,
      phone: phone || existingUser.phone,
      bio: bio || existingUser.bio
    };

    if (role && role !== existingUser.role) {
      updateData.role = role;
    }

    if (currentPassword && newPassword) {
      if (!existingUser.password) {
        return res.status(400).json({ message: 'Current password not set for this user' });
      }

      const isMatch = await bcrypt.compare(currentPassword, existingUser.password);
      if (!isMatch) {
        return res.status(400).json({ message: 'Current password is incorrect' });
      }
      
      if (newPassword.length < 6) {
        return res.status(400).json({ message: 'Password must be at least 6 characters' });
      }
      
      updateData.password = newPassword;
    }

    if (photo) {
      const uploadDir = path.join(__dirname, '../uploads');
      if (!fs.existsSync(uploadDir)) {
        fs.mkdirSync(uploadDir, { recursive: true });
      }

      const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
      const ext = path.extname(photo.originalname);
      const filename = `user-${userId}-${uniqueSuffix}${ext}`;
      const relativePath = path.join('uploads', filename);
      const destPath = path.join(uploadDir, filename);

      await fs.promises.rename(photo.path, destPath);
      updateData.photo_path = relativePath;
      tempFilePath = null; 

      if (existingUser.photo_path) {
        const oldPhotoPath = path.join(__dirname, '..', existingUser.photo_path);
        if (fs.existsSync(oldPhotoPath)) {
          try {
            await fs.promises.unlink(oldPhotoPath);
          } catch (err) {
            console.error('Error deleting old photo:', err);
          }
        }
      }
    }

    const updatedUser = await User.update(userId, updateData);
    if (!updatedUser) {
      throw new Error('Failed to update user profile');
    }

    const { password, ...userResponse } = updatedUser;

    res.json({
      message: 'Profile updated successfully',
      user: userResponse
    });
  } catch (error) {
    console.error('Error updating profile:', error);
    
    if (tempFilePath && fs.existsSync(tempFilePath)) {
      try {
        await fs.promises.unlink(tempFilePath);
      } catch (err) {
        console.error('Error cleaning up uploaded file:', err);
      }
    }
    
    const statusCode = error.message.includes('not found') ? 404 : 500;
    res.status(statusCode).json({ 
      message: error.message || 'Server error updating profile',
      code: error.code || 'INTERNAL_ERROR'
    });
  }
};

module.exports = {
  getProfile,
  updateProfile
};