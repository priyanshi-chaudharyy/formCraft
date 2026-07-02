const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient({ errorFormat: 'minimal' });

const getFormBySlug = async (req, res) => {
  try {
    const { slug } = req.params;

    const form = await prisma.form.findUnique({
      where: { slug },
      include: {
        questions: {
          orderBy: { order: 'asc' }
        }
      }
    });

    if (!form) return res.status(404).json({ message: "Form not found" });
    if (!form.isOpen) return res.status(403).json({ message: "Form is closed to new responses" });

    res.json(form);
  } catch (error) {
    console.error("Get Public Form Error:", error);
    res.status(500).json({ message: "Server Error" });
  }
};

const submitResponse = async (req, res) => {
  try {
    const { slug } = req.params;
    const { answers, duration } = req.body; // Array of { questionId, value } + optional duration in seconds

    const form = await prisma.form.findUnique({
      where: { slug },
      include: {
        workspace: { include: { user: true } },
      }
    });

    if (!form) return res.status(404).json({ message: "Form not found" });
    if (!form.isOpen) return res.status(403).json({ message: "Form is closed to new responses" });

    // Check plan limits
    const userPlan = form.workspace.user.plan;
    if (userPlan === "FREE") {
      const responseCount = await prisma.response.count({
        where: { formId: form.id }
      });
      if (responseCount >= 100) {
        return res.status(403).json({ message: "This form has reached its response limit." });
      }
    }

    // Save response and answers in a transaction
    const response = await prisma.response.create({
      data: {
        formId: form.id,
        duration: typeof duration === "number" ? duration : null,
        answers: {
          create: answers.map(ans => ({
            questionId: ans.questionId,
            value: typeof ans.value === "string" ? ans.value : JSON.stringify(ans.value)
          }))
        }
      }
    });

    res.status(201).json({ message: "Response submitted successfully", responseId: response.id });
  } catch (error) {
    console.error("Submit Response Error:", error);
    res.status(500).json({ message: "Server Error" });
  }
};

const uploadFile = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: "No file uploaded" });
    }
    
    // Construct the public URL for the file
    const fileUrl = `${req.protocol}://${req.get("host")}/uploads/${req.file.filename}`;
    
    res.json({ url: fileUrl });
  } catch (error) {
    console.error("Upload File Error:", error);
    res.status(500).json({ message: "Server Error" });
  }
};

module.exports = {
  getFormBySlug,
  submitResponse,
  uploadFile
};
