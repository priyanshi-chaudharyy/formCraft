const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();
const crypto = require("crypto");
const { parse } = require("json2csv");

exports.getForms = async (req, res) => {
  try {
    console.log("Fetching forms for user:", req.user.id);
    const workspaces = await prisma.workspace.findMany({
      where: { userId: req.user.id },
      include: { forms: { include: { _count: { select: { responses: true } } }, orderBy: { createdAt: "desc" } } },
    });
    console.log("Successfully fetched workspaces:", workspaces.length);
    res.json(workspaces);
  } catch (error) {
    console.error("GET FORMS ERROR:");
    console.error(error.message);
    console.error(error.stack);
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

exports.getFormById = async (req, res) => {
  try {
    const form = await prisma.form.findFirst({
      where: { id: req.params.formId, workspace: { userId: req.user.id } },
      include: { questions: { orderBy: { order: "asc" } } },
    });
    if (!form) return res.status(404).json({ message: "Form not found" });
    res.json(form);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
};

exports.createForm = async (req, res) => {
  try {
    const { title, description, workspaceId } = req.body;
    let targetWorkspaceId = workspaceId;

    // Check plan limits for form creation
    if (req.user.plan === "FREE") {
      const existingFormCount = await prisma.form.count({
        where: { workspace: { userId: req.user.id } }
      });
      if (existingFormCount >= 3) {
        return res.status(403).json({ message: "Free plan is limited to 3 forms. Upgrade to Pro for unlimited forms." });
      }
    }

    if (!targetWorkspaceId) {
      const defaultWorkspace = await prisma.workspace.findFirst({ where: { userId: req.user.id } });
      if (defaultWorkspace) {
        targetWorkspaceId = defaultWorkspace.id;
      } else {
        const newWorkspace = await prisma.workspace.create({ data: { name: "My Workspace", userId: req.user.id } });
        targetWorkspaceId = newWorkspace.id;
      }
    }

    const form = await prisma.form.create({
      data: { title, description: description || "", workspaceId: targetWorkspaceId, slug: crypto.randomBytes(6).toString("hex") },
    });
    res.status(201).json(form);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
};

exports.updateForm = async (req, res) => {
  try {
    const { title, description, theme, isOpen } = req.body;
    const form = await prisma.form.updateMany({
      where: { id: req.params.formId, workspace: { userId: req.user.id } },
      data: { title, description, theme, isOpen },
    });
    if (form.count === 0) return res.status(404).json({ message: "Form not found" });
    res.json({ message: "Form updated" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
};

exports.deleteForm = async (req, res) => {
  try {
    const form = await prisma.form.findFirst({ where: { id: req.params.formId, workspace: { userId: req.user.id } } });
    if (!form) return res.status(404).json({ message: "Form not found" });
    
    await prisma.$transaction([
      prisma.answer.deleteMany({ where: { response: { formId: form.id } } }),
      prisma.response.deleteMany({ where: { formId: form.id } }),
      prisma.question.deleteMany({ where: { formId: form.id } }),
      prisma.form.delete({ where: { id: form.id } })
    ]);
    
    res.json({ message: "Form deleted" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
};

exports.bulkUpdateQuestions = async (req, res) => {
  try {
    const { questions } = req.body;
    const formId = req.params.formId;

    const form = await prisma.form.findFirst({ where: { id: formId, workspace: { userId: req.user.id } } });
    if (!form) return res.status(404).json({ message: "Form not found" });

    await prisma.$transaction(async (tx) => {
      const existingQuestions = await tx.question.findMany({ where: { formId } });
      const incomingIds = questions
        .map(q => q.id)
        .filter(id => id && !id.startsWith("q_") && !id.startsWith("temp_"));

      // 1. Delete questions that are no longer in the payload
      const questionsToDelete = existingQuestions.filter(q => !incomingIds.includes(q.id));
      if (questionsToDelete.length > 0) {
        await tx.question.deleteMany({
          where: { id: { in: questionsToDelete.map(q => q.id) } }
        });
      }

      // 2. Upsert (Create or Update) the incoming questions
      for (let i = 0; i < questions.length; i++) {
        const q = questions[i];
        const isExisting = q.id && !q.id.startsWith("q_") && !q.id.startsWith("temp_");

        if (isExisting) {
          await tx.question.update({
            where: { id: q.id },
            data: {
              type: q.type,
              label: q.label,
              required: q.required,
              options: q.options || [],
              order: i,
            }
          });
        } else {
          await tx.question.create({
            data: {
              formId,
              type: q.type,
              label: q.label,
              required: q.required,
              options: q.options || [],
              order: i,
            }
          });
        }
      }
    });

    res.json({ message: "Questions updated successfully" });
  } catch (error) {
    console.error("BULK UPDATE ERROR:", error.message);
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

exports.getFormResponses = async (req, res) => {
  try {
    const formId = req.params.formId;
    const form = await prisma.form.findFirst({
      where: { id: formId, workspace: { userId: req.user.id } },
      include: { questions: { orderBy: { order: "asc" } } }
    });
    if (!form) return res.status(404).json({ message: "Form not found" });

    const responses = await prisma.response.findMany({
      where: { formId },
      include: {
        answers: {
          include: { question: { select: { id: true, label: true, type: true } } }
        }
      },
      orderBy: { createdAt: "desc" }
    });

    res.json({ form, responses });
  } catch (error) {
    console.error("GET RESPONSES ERROR:", error.message);
    res.status(500).json({ message: "Server error" });
  }
};

exports.deleteResponse = async (req, res) => {
  try {
    const { formId, responseId } = req.params;
    const form = await prisma.form.findFirst({
      where: { id: formId, workspace: { userId: req.user.id } }
    });
    if (!form) return res.status(404).json({ message: "Form not found" });

    const response = await prisma.response.findFirst({
      where: { id: responseId, formId }
    });
    if (!response) return res.status(404).json({ message: "Response not found" });

    await prisma.$transaction([
      prisma.answer.deleteMany({ where: { responseId } }),
      prisma.response.delete({ where: { id: responseId } })
    ]);

    res.json({ message: "Response deleted" });
  } catch (error) {
    console.error("DELETE RESPONSE ERROR:", error.message);
    res.status(500).json({ message: "Server error" });
  }
};

exports.getDashboardStats = async (req, res) => {
  try {
    console.log("Fetching dashboard stats for user:", req.user.id);
    const forms = await prisma.form.findMany({
      where: { workspace: { userId: req.user.id } },
      include: {
        _count: { select: { responses: true } },
        questions: { select: { id: true, required: true } },
        responses: { select: { id: true, duration: true, createdAt: true, answers: { select: { questionId: true } } } }
      }
    });
    console.log("Successfully fetched stats for", forms.length, "forms");

    const activeForms = forms.filter(f => f.isOpen).length;
    let totalResponses = 0;
    let totalDuration = 0;
    let responsesWithDurationCount = 0;
    let completedResponsesCount = 0;
    
    // For response trend
    const responseDates = {};
    const last30Days = [...Array(30)].map((_, i) => {
      const d = new Date();
      d.setDate(d.getDate() - (29 - i));
      return d.toISOString().split("T")[0];
    });
    
    last30Days.forEach(date => { responseDates[date] = 0; });

    forms.forEach(form => {
      totalResponses += form._count.responses;
      const requiredQuestionIds = form.questions.filter(q => q.required).map(q => q.id);

      form.responses.forEach(response => {
        if (response.duration) {
          totalDuration += response.duration;
          responsesWithDurationCount++;
        }
        
        const answeredQuestionIds = new Set(response.answers.map(a => a.questionId));
        const isCompleted = requiredQuestionIds.every(id => answeredQuestionIds.has(id));
        if (isCompleted) {
          completedResponsesCount++;
        }
        
        // Response trend logic
        const dateStr = new Date(response.createdAt).toISOString().split("T")[0];
        if (responseDates[dateStr] !== undefined) {
          responseDates[dateStr]++;
        }
      });
    });

    const completionRate = totalResponses > 0 ? Math.round((completedResponsesCount / totalResponses) * 100) : 0;
    const avgResponseTime = responsesWithDurationCount > 0 ? Math.round(totalDuration / responsesWithDurationCount) : 0;

    const responseTrend = Object.keys(responseDates).map(date => ({
      date,
      value: responseDates[date]
    })).sort((a, b) => a.date.localeCompare(b.date));

    res.json({
      totalForms: forms.length,
      activeForms,
      totalResponses,
      completionRate,
      avgTime: avgResponseTime > 0 ? `${Math.floor(avgResponseTime/60)}m ${avgResponseTime%60}s` : "N/A",
      responseTrend
    });
  } catch (error) {
    console.error("GET STATS ERROR:");
    console.error(error.message);
    console.error(error.stack);
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

exports.exportResponsesCSV = async (req, res) => {
  try {
    const formId = req.params.formId;
    
    // Support both auth methods: query token (for direct download) or bearer token
    let userId;
    if (req.query.token) {
      try {
        const jwt = require("jsonwebtoken");
        const decoded = jwt.verify(req.query.token, process.env.JWT_SECRET || "fallback_secret");
        userId = decoded.id;
      } catch(e) {
        return res.status(401).json({ message: "Invalid token" });
      }
    } else if (req.user) {
      userId = req.user.id;
    } else {
      return res.status(401).json({ message: "Unauthorized" });
    }

    // CSV Export is a Pro-only feature
    const exportUser = await prisma.user.findUnique({ where: { id: userId }, select: { plan: true } });
    if (!exportUser || exportUser.plan !== "PRO") {
      return res.status(403).json({ message: "CSV Export is a Pro feature. Upgrade to Pro to use this." });
    }

    const form = await prisma.form.findFirst({
      where: { id: formId, workspace: { userId } },
      include: {
        questions: { orderBy: { order: 'asc' } },
        responses: {
          include: { answers: { include: { question: true } } },
          orderBy: { createdAt: 'desc' }
        }
      }
    });

    if (!form) return res.status(404).json({ message: "Form not found" });
    if (form.responses.length === 0) {
      return res.status(400).json({ message: "No responses to export" });
    }

    // Build CSV rows: each row has SubmittedAt + one column per question (by label)
    const fields = ["SubmittedAt", ...form.questions.map(q => q.label)];
    const csvData = form.responses.map(response => {
      const row = { SubmittedAt: response.createdAt.toLocaleString("en-US", { year: "numeric", month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" }) };
      form.questions.forEach(q => {
        const answer = response.answers.find(a => a.questionId === q.id);
        row[q.label] = answer ? answer.value : "";
      });
      return row;
    });

    const csv = parse(csvData, { fields });
    res.header('Content-Type', 'text/csv');
    res.attachment(`${form.title.replace(/[^a-z0-9]/gi, '_').toLowerCase()}_responses.csv`);
    return res.send(csv);
  } catch (error) {
    console.error("EXPORT CSV ERROR:", error.message);
    res.status(500).json({ message: "Server error" });
  }
};

exports.getFormAnalytics = async (req, res) => {
  try {
    const formId = req.params.formId;
    const form = await prisma.form.findFirst({
      where: { id: formId, workspace: { userId: req.user.id } },
      include: {
        questions: { orderBy: { order: "asc" } },
        responses: { include: { answers: true }, orderBy: { createdAt: "asc" } }
      }
    });

    if (!form) return res.status(404).json({ message: "Form not found" });

    const totalResponses = form.responses.length;
    let completedResponsesCount = 0;
    let totalDuration = 0;
    let responsesWithDurationCount = 0;
    
    const requiredQuestionIds = form.questions.filter(q => q.required).map(q => q.id);

    // Response Trend (last 30 days)
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    const dateMap = {};
    for (let i = 0; i <= 30; i++) {
      const d = new Date(thirtyDaysAgo);
      d.setDate(d.getDate() + i);
      dateMap[d.toISOString().split("T")[0]] = 0;
    }

    const dayOfWeekMap = { "Mon": 0, "Tue": 0, "Wed": 0, "Thu": 0, "Fri": 0, "Sat": 0, "Sun": 0 };
    const dayNames = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

    form.responses.forEach(response => {
      // Completion and duration
      if (response.duration) {
        totalDuration += response.duration;
        responsesWithDurationCount++;
      }
      const answeredQuestionIds = new Set(response.answers.map(a => a.questionId));
      const isCompleted = requiredQuestionIds.every(id => answeredQuestionIds.has(id));
      if (isCompleted || requiredQuestionIds.length === 0) completedResponsesCount++;

      // Trend
      const dString = new Date(response.createdAt).toISOString().split("T")[0];
      if (dateMap[dString] !== undefined) dateMap[dString]++;
      
      // Day of Week
      const dayName = dayNames[new Date(response.createdAt).getDay()];
      dayOfWeekMap[dayName]++;
    });

    const responseTrend = Object.keys(dateMap).map(date => ({ date, count: dateMap[date] }));
    const responsesByDayOfWeek = Object.keys(dayOfWeekMap).map(day => ({ day, count: dayOfWeekMap[day] }));

    const completionRate = totalResponses > 0 ? Math.round((completedResponsesCount / totalResponses) * 100) : 0;
    const avgCompletionTime = responsesWithDurationCount > 0 ? Math.round(totalDuration / responsesWithDurationCount) : 0;

    // Question Breakdowns
    const questionBreakdowns = form.questions.map(q => {
      // Count how many responses have an answer for this question
      const totalAnswered = form.responses.filter(r => r.answers.some(a => a.questionId === q.id)).length;
      const breakdown = { id: q.id, label: q.label, type: q.type, totalAnswered, data: [] };
      
      if (["MULTIPLE_CHOICE", "CHECKBOX", "DROPDOWN"].includes(q.type)) {
        const optionCounts = {};
        q.options.forEach(opt => optionCounts[opt] = 0);
        
        form.responses.forEach(r => {
          const answer = r.answers.find(a => a.questionId === q.id);
          if (answer && answer.value) {
            try {
              const parsed = JSON.parse(answer.value);
              if (Array.isArray(parsed)) {
                parsed.forEach(v => { if (optionCounts[v] !== undefined) optionCounts[v]++; });
              } else {
                if (optionCounts[parsed] !== undefined) optionCounts[parsed]++;
              }
            } catch {
              if (optionCounts[answer.value] !== undefined) optionCounts[answer.value]++;
            }
          }
        });
        
        // Use { value: optionName, count: N } to match Recharts dataKeys
        breakdown.data = Object.keys(optionCounts).map(opt => ({ value: opt, count: optionCounts[opt] }));
      }
      
      return breakdown;
    });

    res.json({
      formTitle: form.title,
      totalResponses,
      completionRate,
      avgCompletionTime,
      responseTrend,
      responsesByDayOfWeek,
      questionBreakdowns
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
};
