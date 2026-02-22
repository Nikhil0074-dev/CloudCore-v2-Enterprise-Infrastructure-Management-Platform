const router = require("express").Router();
const {
  createTicket, getMyTickets, getAllTickets,
  getTicket, addReply, updateTicket, deleteTicket,
} = require("../controllers/ticketController");
const { protect, authorize } = require("../middleware/authMiddleware");

router.post("/",              protect, createTicket);
router.get ("/my",            protect, getMyTickets);
router.get ("/",              protect, authorize("admin"), getAllTickets);
router.get ("/:id",           protect, getTicket);
router.post("/:id/reply",     protect, addReply);
router.put ("/:id",           protect, authorize("admin"), updateTicket);
router.delete("/:id",         protect, authorize("admin"), deleteTicket);

module.exports = router;
