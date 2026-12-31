import Recipe from "../models/Recipe.js";
import RecipeNote from "../models/RecipeNote.js";

const MAX_NOTES_PER_RECIPE = 40;

const toNoteJson = (note) => ({
  _id: note._id,
  body: note.body,
  createdAt: note.createdAt,
  updatedAt: note.updatedAt,
});

export const listNotes = async (req, res) => {
  try {
    const exists = await Recipe.exists({ _id: req.params.id });
    if (!exists) {
      return res.status(404).json({ message: "Recipe not found" });
    }

    const notes = await RecipeNote.find({
      recipe: req.params.id,
      user: req.user._id,
    })
      .sort({ createdAt: -1 })
      .limit(MAX_NOTES_PER_RECIPE)
      .lean();

    return res.status(200).json({ notes: notes.map(toNoteJson) });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

export const createNote = async (req, res) => {
  try {
    const exists = await Recipe.exists({ _id: req.params.id });
    if (!exists) {
      return res.status(404).json({ message: "Recipe not found" });
    }

    const count = await RecipeNote.countDocuments({
      recipe: req.params.id,
      user: req.user._id,
    });
    if (count >= MAX_NOTES_PER_RECIPE) {
      return res.status(400).json({
        message: `You can keep up to ${MAX_NOTES_PER_RECIPE} notes on a recipe`,
      });
    }

    const note = await RecipeNote.create({
      recipe: req.params.id,
      user: req.user._id,
      body: req.body.body.trim(),
    });

    return res.status(201).json(toNoteJson(note));
  } catch (error) {
    if (error.name === "ValidationError") {
      return res.status(400).json({ message: error.message });
    }
    return res.status(500).json({ message: error.message });
  }
};

export const updateNote = async (req, res) => {
  try {
    const note = await RecipeNote.findOne({
      _id: req.params.noteId,
      recipe: req.params.id,
      user: req.user._id,
    });
    if (!note) {
      return res.status(404).json({ message: "Note not found" });
    }

    note.body = req.body.body.trim();
    await note.save();
    return res.status(200).json(toNoteJson(note));
  } catch (error) {
    if (error.name === "ValidationError") {
      return res.status(400).json({ message: error.message });
    }
    return res.status(500).json({ message: error.message });
  }
};

export const deleteNote = async (req, res) => {
  try {
    const note = await RecipeNote.findOne({
      _id: req.params.noteId,
      recipe: req.params.id,
      user: req.user._id,
    });
    if (!note) {
      return res.status(404).json({ message: "Note not found" });
    }

    await note.deleteOne();
    return res.status(200).json({ message: "Note deleted" });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};
