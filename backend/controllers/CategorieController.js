const Categorie = require('../models/Categorie');


exports.getCategories = async (req, res) => {
  try {
    const categories = await Categorie.find({});
    res.status(200).json(categories);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching categories', error });
  }
};


exports.createCategorie = async (req, res) => {
  try {
    const { name } = req.body;
    if (!name) {
      return res.status(400).json({ message: 'Category name is required' });
    }
    const existing = await Categorie.findOne({ name });
    if (existing) {
      return res.status(400).json({ message: 'Category already exists' });
    }
    const categorie = new Categorie({ name });
    await categorie.save();
    res.status(201).json(categorie);
  } catch (error) {
    res.status(500).json({ message: 'Error creating category', error });
  }
};


exports.updateCategorie = async (req, res) => {
  try {
    const { id } = req.params;
    const { name } = req.body;
    const categorie = await Categorie.findByIdAndUpdate(id, { name }, { new: true });
    if (!categorie) {
      return res.status(404).json({ message: 'Category not found' });
    }
    res.status(200).json(categorie);
  } catch (error) {
    res.status(500).json({ message: 'Error updating category', error });
  }
};


exports.deleteCategorie = async (req, res) => {
  try {
    const { id } = req.params;
    const categorie = await Categorie.findByIdAndDelete(id);
    if (!categorie) {
      return res.status(404).json({ message: 'Category not found' });
    }
    res.status(200).json({ message: 'Category deleted' });
  } catch (error) {
    res.status(500).json({ message: 'Error deleting category', error });
  }
};
