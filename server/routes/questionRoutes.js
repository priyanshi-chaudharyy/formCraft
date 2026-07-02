const express = require("express");
const router = express.Router({ mergeParams: true }); // Important: merge params to access formId
const {
  addQuestion,
  updateQuestion,
  deleteQuestion,
  reorderQuestions,
  bulkUpsertQuestions
} = require("../controllers/questionController");
const { protect } = require("../middleware/authMiddleware");
router.use(protect);

router.post("/bulk", bulkUpsertQuestions);
router.post("/", addQuestion);
router.put("/reorder", reorderQuestions);
router.route("/:questionId")
  .put(updateQuestion)
  .delete(deleteQuestion);

module.exports = router;
