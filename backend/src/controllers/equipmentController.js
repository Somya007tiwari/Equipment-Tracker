const { pool } = require('../config/db');
const { emitEquipmentEvent } = require('../socket/socket');

const ALLOWED_STATUSES = ['Available', 'In Use', 'Under Maintenance'];
const MAX_NAME_LENGTH = 150;
const MAX_TYPE_LENGTH = 100;

function parseEquipmentId(idParam) {
  if (!/^\d+$/.test(String(idParam))) {
    return null;
  }
  const id = Number(idParam);
  return id > 0 ? id : null;
}

function getTrimmedText(value) {
  return typeof value === 'string' ? value.trim() : '';
}

function validateEquipmentFields(name, type, status, validateStatus) {
  if (!name) {
    return 'Equipment name is required';
  }
  if (name.length > MAX_NAME_LENGTH) {
    return `Equipment name must be ${MAX_NAME_LENGTH} characters or fewer`;
  }
  if (!type) {
    return 'Equipment type is required';
  }
  if (type.length > MAX_TYPE_LENGTH) {
    return `Equipment type must be ${MAX_TYPE_LENGTH} characters or fewer`;
  }
  if (validateStatus && !ALLOWED_STATUSES.includes(status)) {
    return `Invalid status. Allowed values: ${ALLOWED_STATUSES.join(', ')}`;
  }
  return null;
}

async function createEquipment(req, res) {
  try {
    const name = getTrimmedText(req.body?.name);
    const type = getTrimmedText(req.body?.type);
    const rawStatus = req.body?.status;
    const status = rawStatus === undefined ? 'Available' : getTrimmedText(rawStatus);

    const validationError = validateEquipmentFields(name, type, status, true);
    if (validationError) {
      return res.status(400).json({ message: validationError });
    }

    const result = await pool.query(
      `INSERT INTO equipment (name, type, status, created_by)
       VALUES ($1, $2, $3, $4)
       RETURNING id, name, type, status, created_by, created_at, updated_at`,
      [name, type, status, req.user.id]
    );

    const equipment = result.rows[0];
    emitEquipmentEvent('equipment:created', { equipment });

    return res.status(201).json({
      message: 'Equipment added successfully',
      equipment,
    });
  } catch (error) {
    console.error('Create equipment error:', error.message);
    return res.status(500).json({ message: 'Failed to add equipment' });
  }
}

async function getAllEquipment(req, res) {
  try {
    const result = await pool.query(
      `SELECT id, name, type, status, created_by, created_at, updated_at
       FROM equipment
       ORDER BY created_at DESC, id DESC`
    );

    return res.json({ equipment: result.rows });
  } catch (error) {
    console.error('Get all equipment error:', error.message);
    return res.status(500).json({ message: 'Failed to fetch equipment' });
  }
}

async function getEquipmentById(req, res) {
  try {
    const equipmentId = parseEquipmentId(req.params.id);
    if (!equipmentId) {
      return res.status(400).json({ message: 'Invalid equipment ID' });
    }

    const result = await pool.query(
      `SELECT id, name, type, status, created_by, created_at, updated_at
       FROM equipment
       WHERE id = $1`,
      [equipmentId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Equipment not found' });
    }

    return res.json({ equipment: result.rows[0] });
  } catch (error) {
    console.error('Get equipment by ID error:', error.message);
    return res.status(500).json({ message: 'Failed to fetch equipment' });
  }
}

async function updateEquipment(req, res) {
  try {
    const equipmentId = parseEquipmentId(req.params.id);
    if (!equipmentId) {
      return res.status(400).json({ message: 'Invalid equipment ID' });
    }

    const name = getTrimmedText(req.body?.name);
    const type = getTrimmedText(req.body?.type);
    const hasStatus = req.body?.status !== undefined;
    const status = hasStatus ? getTrimmedText(req.body.status) : null;

    const validationError = validateEquipmentFields(name, type, status, hasStatus);
    if (validationError) {
      return res.status(400).json({ message: validationError });
    }

    const result = await pool.query(
      `UPDATE equipment
       SET name = $1,
           type = $2,
           status = COALESCE($3, status),
           updated_at = CURRENT_TIMESTAMP
       WHERE id = $4
       RETURNING id, name, type, status, created_by, created_at, updated_at`,
      [name, type, status, equipmentId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Equipment not found' });
    }

    const equipment = result.rows[0];
    emitEquipmentEvent('equipment:updated', { equipment });

    return res.json({
      message: 'Equipment updated successfully',
      equipment,
    });
  } catch (error) {
    console.error('Update equipment error:', error.message);
    return res.status(500).json({ message: 'Failed to update equipment' });
  }
}

async function deleteEquipment(req, res) {
  try {
    const equipmentId = parseEquipmentId(req.params.id);
    if (!equipmentId) {
      return res.status(400).json({ message: 'Invalid equipment ID' });
    }

    const result = await pool.query(
      'DELETE FROM equipment WHERE id = $1 RETURNING id',
      [equipmentId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Equipment not found' });
    }

    const deletedId = result.rows[0].id;
    emitEquipmentEvent('equipment:deleted', { deletedId });

    return res.json({
      message: 'Equipment deleted successfully',
      deletedId,
    });
  } catch (error) {
    console.error('Delete equipment error:', error.message);
    return res.status(500).json({ message: 'Failed to delete equipment' });
  }
}

async function updateEquipmentStatus(req, res) {
  try {
    const equipmentId = parseEquipmentId(req.params.id);
    if (!equipmentId) {
      return res.status(400).json({ message: 'Invalid equipment ID' });
    }

    const status = getTrimmedText(req.body?.status);
    if (!ALLOWED_STATUSES.includes(status)) {
      return res.status(400).json({
        message: `Invalid status. Allowed values: ${ALLOWED_STATUSES.join(', ')}`,
      });
    }

    const result = await pool.query(
      `UPDATE equipment
       SET status = $1,
           updated_at = CURRENT_TIMESTAMP
       WHERE id = $2
       RETURNING id, name, type, status, created_by, created_at, updated_at`,
      [status, equipmentId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Equipment not found' });
    }

    const equipment = result.rows[0];
    emitEquipmentEvent('equipment:statusUpdated', { equipment });

    return res.json({
      message: 'Equipment status updated successfully',
      equipment,
    });
  } catch (error) {
    console.error('Update equipment status error:', error.message);
    return res.status(500).json({ message: 'Failed to update equipment status' });
  }
}

module.exports = {
  createEquipment,
  getAllEquipment,
  getEquipmentById,
  updateEquipment,
  deleteEquipment,
  updateEquipmentStatus,
};
