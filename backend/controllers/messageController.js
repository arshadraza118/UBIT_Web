const Message = require('../models/Message');
const User = require('../models/User');

// @desc    Get contacts with last message and unread count
// @route   GET /api/messages/contacts
const getContacts = async (req, res) => {
  try {
    const currentUserId = req.user._id;
    const users = await User.find({ _id: { $ne: currentUserId } }).select('name email role');
    
    const contactsWithData = await Promise.all(users.map(async (user) => {
      // Find last message between current user and this user
      const lastMessage = await Message.findOne({
        $or: [
          { sender: currentUserId, receiver: user._id },
          { sender: user._id, receiver: currentUserId }
        ]
      }).sort({ createdAt: -1 });

      // Count unread messages from this user to current user
      const unreadCount = await Message.countDocuments({
        sender: user._id,
        receiver: currentUserId,
        isRead: false
      });

      return {
        ...user.toObject(),
        lastMessage: lastMessage ? lastMessage.text : null,
        lastMessageTime: lastMessage ? lastMessage.createdAt : null,
        unreadCount
      };
    }));

    // Sort by last message time (most recent first)
    contactsWithData.sort((a, b) => {
      if (!a.lastMessageTime) return 1;
      if (!b.lastMessageTime) return -1;
      return new Date(b.lastMessageTime) - new Date(a.lastMessageTime);
    });

    res.json(contactsWithData);
  } catch (error) {
    res.status(500).json({ message: `Server error: ${error.message}` });
  }
};

// @desc    Get messages for a specific contact
// @route   GET /api/messages/:contactId
const getMessages = async (req, res) => {
  try {
    const contactId = req.params.contactId;
    const messages = await Message.find({
      $or: [
        { sender: req.user._id, receiver: contactId },
        { sender: contactId, receiver: req.user._id }
      ]
    }).sort({ createdAt: 1 });

    // Mark received messages as read
    await Message.updateMany(
      { sender: contactId, receiver: req.user._id, isRead: false },
      { isRead: true }
    );

    res.json(messages);
  } catch (error) {
    res.status(500).json({ message: `Server error: ${error.message}` });
  }
};

// @desc    Send a message
// @route   POST /api/messages
const sendMessage = async (req, res) => {
  try {
    const { receiverId, text } = req.body;
    const message = await Message.create({
      sender: req.user._id,
      receiver: receiverId,
      text
    });
    res.status(201).json(message);
  } catch (error) {
    res.status(500).json({ message: `Server error: ${error.message}` });
  }
};

module.exports = {
  getContacts,
  getMessages,
  sendMessage
};
