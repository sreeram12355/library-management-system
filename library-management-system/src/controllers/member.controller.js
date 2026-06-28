const UserModel = require('../models/user.model');
const BorrowingModel = require('../models/borrowing.model');

const MemberController = {
  async getAllMembers(req, res) {
    try {
      const members = await UserModel.findAllMembers();
      return res.status(200).json({
        success: true,
        data: { members, total: members.length },
      });
    } catch (err) {
      console.error('Get members error:', err);
      return res.status(500).json({ success: false, message: 'Internal server error.' });
    }
  },

  async deleteMember(req, res) {
    try {
      const member = await UserModel.findById(req.params.id);
      if (!member) {
        return res.status(404).json({ success: false, message: 'Member not found.' });
      }

      if (member.role !== 'member') {
        return res.status(400).json({
          success: false,
          message: 'You can only delete member accounts.',
        });
      }

      await UserModel.deleteById(req.params.id);
      return res.status(200).json({
        success: true,
        message: 'Member deleted successfully.',
      });
    } catch (err) {
      console.error('Delete member error:', err);
      return res.status(500).json({ success: false, message: 'Internal server error.' });
    }
  },

  async getMyBooks(req, res) {
    try {
      const books = await BorrowingModel.findByUserId(req.user.id);
      return res.status(200).json({
        success: true,
        data: { books, total: books.length },
      });
    } catch (err) {
      console.error('Get my books error:', err);
      return res.status(500).json({ success: false, message: 'Internal server error.' });
    }
  },
};

module.exports = MemberController;
