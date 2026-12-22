const express = require('express');
const authMiddleware = require('../middleware/authMiddleware');
const {
  createEquipment,
  getAllEquipment,
  getEquipmentById,
  updateEquipment,
  deleteEquipment,
  updateEquipmentStatus,
} = require('../controllers/equipmentController');

const router = express.Router();

// Protect all equipment endpoints with JWT authentication
router.use(authMiddleware);

router.post('/', createEquipment);
router.get('/', getAllEquipment);
router.get('/:id', getEquipmentById);
router.put('/:id', updateEquipment);
router.delete('/:id', deleteEquipment);
router.patch('/:id/status', updateEquipmentStatus);

module.exports = router;
