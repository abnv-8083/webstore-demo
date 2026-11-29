export const handleImageUpload = (req, res) => {
  if (!req.file) {
    return res.status(400).json({ message: 'No image file was uploaded.' });
  }
  const url = `/uploads/${req.file.filename}`;
  res.status(201).json({ url, filename: req.file.filename });
};
