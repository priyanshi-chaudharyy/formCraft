const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient({ errorFormat: 'minimal' });

// GET /api/forms/:formId/analytics
const getAnalytics = async (req, res) => {
  try {
    const { formId } = req.params;

    // Verify form belongs to user
    const form = await prisma.form.findFirst({
      where: {
        id: formId,
        workspace: { userId: req.user.id }
      },
      include: {
        questions: { orderBy: { order: 'asc' } }
      }
    });

    if (!form) return res.status(404).json({ message: "Form not found" });

    // Fetch all responses with answers
    const responses = await prisma.response.findMany({
      where: { formId },
      include: { answers: true },
      orderBy: { createdAt: 'asc' }
    });

    const totalResponses = responses.length;

    // --- 1. Response Trend (last 30 days, grouped by date) ---
    const now = new Date();
    const thirtyDaysAgo = new Date(now);
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    // Build a map of all 30 days initialized to 0
    const trendMap = {};
    for (let i = 0; i < 30; i++) {
      const d = new Date(thirtyDaysAgo);
      d.setDate(d.getDate() + i);
      const key = d.toISOString().split('T')[0]; // YYYY-MM-DD
      trendMap[key] = 0;
    }

    // Count responses per day
    responses.forEach(r => {
      const key = r.createdAt.toISOString().split('T')[0];
      if (trendMap[key] !== undefined) {
        trendMap[key]++;
      }
    });

    const responseTrend = Object.entries(trendMap).map(([date, count]) => ({
      date,
      count
    }));

    // --- 2. Average Completion Time ---
    const durationsWithValue = responses.filter(r => r.duration != null && r.duration > 0);
    let avgCompletionTime = null;
    if (durationsWithValue.length > 0) {
      const totalDuration = durationsWithValue.reduce((sum, r) => sum + r.duration, 0);
      avgCompletionTime = Math.round(totalDuration / durationsWithValue.length);
    }

    // --- 3. Completion Rate ---
    const requiredQuestionIds = form.questions.filter(q => q.required).map(q => q.id);
    let completedCount = 0;
    if (requiredQuestionIds.length === 0) {
      // If no required questions, all submissions count as complete
      completedCount = totalResponses;
    } else {
      responses.forEach(r => {
        const answeredQuestionIds = new Set(r.answers.map(a => a.questionId));
        const allRequired = requiredQuestionIds.every(id => answeredQuestionIds.has(id));
        if (allRequired) completedCount++;
      });
    }
    const completionRate = totalResponses > 0
      ? Math.round((completedCount / totalResponses) * 100)
      : 0;

    // --- 4. Per-Question Breakdowns ---
    const questionBreakdowns = form.questions.map(question => {
      const answersForQ = [];
      responses.forEach(r => {
        r.answers.forEach(a => {
          if (a.questionId === question.id) {
            answersForQ.push(a.value);
          }
        });
      });

      const breakdown = {
        questionId: question.id,
        label: question.label,
        type: question.type,
        totalAnswered: answersForQ.length,
        data: []
      };

      // For choice-based and rating questions, count distribution
      if (["MULTIPLE_CHOICE", "CHECKBOX", "DROPDOWN", "RATING"].includes(question.type)) {
        const countMap = {};

        if (question.type === "RATING") {
          // Initialize 1-5 stars
          for (let i = 1; i <= 5; i++) {
            countMap[String(i)] = 0;
          }
        } else if (question.options && question.options.length > 0) {
          // Initialize all defined options to 0
          question.options.forEach(opt => { countMap[opt] = 0; });
        }

        answersForQ.forEach(val => {
          if (question.type === "CHECKBOX") {
            // Checkbox values are stored as comma-separated or JSON array
            let values = [];
            try {
              values = JSON.parse(val);
            } catch {
              values = val.split(",").map(v => v.trim());
            }
            values.forEach(v => {
              countMap[v] = (countMap[v] || 0) + 1;
            });
          } else {
            countMap[val] = (countMap[val] || 0) + 1;
          }
        });

        breakdown.data = Object.entries(countMap).map(([value, count]) => ({
          value,
          count
        }));

        // Sort by count descending for non-rating types
        if (question.type !== "RATING") {
          breakdown.data.sort((a, b) => b.count - a.count);
        }
      }

      return breakdown;
    });

    // --- 5. Responses by Day of Week ---
    const dayOfWeekCounts = [0, 0, 0, 0, 0, 0, 0]; // Sun-Sat
    const dayLabels = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
    responses.forEach(r => {
      dayOfWeekCounts[r.createdAt.getDay()]++;
    });
    const responsesByDayOfWeek = dayLabels.map((label, i) => ({
      day: label,
      count: dayOfWeekCounts[i]
    }));

    res.json({
      formTitle: form.title,
      totalResponses,
      responseTrend,
      avgCompletionTime,
      completionRate,
      questionBreakdowns,
      responsesByDayOfWeek
    });
  } catch (error) {
    console.error("Analytics Error:", error);
    res.status(500).json({ message: "Server Error" });
  }
};

module.exports = { getAnalytics };
