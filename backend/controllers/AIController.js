// AIController.js - Logic for handling university-specific AI queries

const knowledgeBase = [
  {
    keywords: ['fee', 'payment', 'tuition', 'pay'],
    response: "To submit your fees, please login to the portal, go to 'Account Details', and download your challan. Payments can be made at any designated university bank branch or via the online banking app. The deadline for this semester is February 15th."
  },
  {
    keywords: ['admission', 'enrollment', 'register', 'enroll'],
    response: "Enrollment for the current semester is open until the end of this month. You can enroll in courses via the 'Courses' tab in your dashboard. If you face any issues, please contact the registrar's office."
  },
  {
    keywords: ['exam', 'midterm', 'final', 'test'],
    response: "The midterm examination schedule has been released and is available in the 'Calendar' section. Final exams are tentatively scheduled for June. Please keep an eye on 'Announcements' for any changes."
  },
  {
    keywords: ['attendance', 'percentage', 'shortage'],
    response: "University policy requires a minimum of 75% attendance to be eligible for exams. You can track your course-wise attendance in the 'Attendance' section of the gateway."
  },
  {
    keywords: ['scholarship', 'financial aid', 'help'],
    response: "The university offers merit-based and need-based scholarships. Applications for the next cycle open in March. Please visit the Student Affairs office for more details."
  }
];

/**
 * @desc    Process AI query
 * @route   POST /api/ai/chat
 * @access  Private
 */
const processChat = async (req, res) => {
  try {
    const { message } = req.body;
    const lowerMessage = message.toLowerCase();

    // Check knowledge base first
    let foundResponse = knowledgeBase.find(item => 
      item.keywords.some(keyword => lowerMessage.includes(keyword))
    );

    if (foundResponse) {
      return res.json({ response: foundResponse.response });
    }

    // Default generic AI-style responses for non-uni queries
    const defaults = [
      "I'm your university assistant. I'm specialized in helping with internal affairs like fees, exams, and attendance. Could you be more specific about what you need help with in those areas?",
      "That sounds like a general academic question. While I'm here to help with university processes, I recommend checking with your professor for specific course content.",
      "I'm not quite sure I understand. Are you asking about fees, admissions, exams, or attendance?"
    ];

    const randomDefault = defaults[Math.floor(Math.random() * defaults.length)];
    res.json({ response: randomDefault });

  } catch (error) {
    res.status(500).json({ message: `Server error: ${error.message}` });
  }
};

module.exports = {
  processChat
};
