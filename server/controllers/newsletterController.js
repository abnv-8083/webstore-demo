import Newsletter from '../models/Newsletter.js';

export const subscribeNewsletter = async (req, res, next) => {
  try {
    const { email } = req.body;
    const cleanEmail = String(email || '').trim().toLowerCase();
    if (!cleanEmail || !/^\S+@\S+\.\S+$/.test(cleanEmail)) {
      return res.status(400).json({ message: 'Please enter a valid email address.' });
    }

    const existing = await Newsletter.findOne({ email: cleanEmail });
    if (existing) {
      return res.json({
        alreadySubscribed: true,
        message: 'You are already on the Atelier 09 journal list.',
      });
    }

    await Newsletter.create({ email: cleanEmail });
    res.status(201).json({
      message: 'Welcome to Atelier 09. Your subscription has been saved.',
    });
  } catch (err) {
    next(err);
  }
};
