const { getDb } = require('../db/connection');
const { verifyPassword, signAccessToken } = require('../middleware/auth');
const { AppError } = require('../middleware/errorHandler');

function login(req, res, next) {
  try {
    const { email, password } = req.body || {};

    if (!email || !password) {
      throw new AppError('Email and password are required.', 400);
    }

    const db = getDb();
    const user = db
      .prepare('SELECT * FROM users WHERE LOWER(email) = LOWER(?)')
      .get(String(email).trim());

    if (!user || !verifyPassword(String(password), user.password_hash)) {
      throw new AppError('Invalid email or password.', 401);
    }

    const token = signAccessToken(user);

    return res.status(200).json({
      token,
      user: {
        id: user.id,
        email: user.email,
        name: user.full_name,
        role: user.role,
      },
    });
  } catch (err) {
    return next(err);
  }
}

function getCurrentUser(req, res) {
  return res.status(200).json({
    user: req.user,
  });
}

module.exports = {
  login,
  getCurrentUser,
};
