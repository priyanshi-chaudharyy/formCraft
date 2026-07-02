const express = require("express");
const router = express.Router();
const {
  getForms,
  getFormById,
  createForm,
  updateForm,
  deleteForm,
  getDashboardStats,
  bulkUpdateQuestions,
  exportResponsesCSV,
  getFormAnalytics,
  getFormResponses,
  deleteResponse
} = require("../controllers/formController");
const { protect } = require("../middleware/authMiddleware");

// All routes here are protected
router.use(protect);

router.get("/stats", getDashboardStats);
router.get("/", getForms);
router.post("/", createForm);
router.get("/:formId", getFormById);
router.put("/:formId", updateForm);
router.delete("/:formId", deleteForm);
router.get("/:formId/analytics", getFormAnalytics);
router.get("/:formId/responses", getFormResponses);
router.delete("/:formId/responses/:responseId", deleteResponse);

// Questions
router.post("/:formId/questions/bulk", bulkUpdateQuestions);

// Export
router.get("/:formId/responses/export", exportResponsesCSV);

module.exports = router;
