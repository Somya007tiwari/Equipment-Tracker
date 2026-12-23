const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '.env') });

const jwt = require('jsonwebtoken');
const { io } = require('socket.io-client');
const { pool } = require('./src/config/db');

const BASE_URL = process.env.TEST_API_URL || `http://localhost:${process.env.PORT || 5000}`;
const TEST_EMAIL = 'qa_socket_test@eyerov.local';

async function apiRequest(endpoint, options = {}) {
  const res = await fetch(`${BASE_URL}${endpoint}`, options);
  const data = await res.json().catch(() => ({}));
  return { status: res.status, data };
}

function connectSocket(token) {
  return new Promise((resolve, reject) => {
    const socket = io(BASE_URL, {
      auth: token ? { token } : {},
      reconnection: false,
      timeout: 4000,
    });

    socket.on('connect', () => resolve(socket));
    socket.on('connect_error', (err) => {
      socket.close();
      reject(err);
    });
  });
}

function waitForEvent(socket, eventName, timeoutMs = 4000) {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => {
      reject(new Error(`Timed out waiting for "${eventName}"`));
    }, timeoutMs);

    socket.once(eventName, (payload) => {
      clearTimeout(timer);
      resolve(payload);
    });
  });
}

async function runTests() {
  const results = [];
  let createdEquipmentId = null;
  let client1 = null;
  let client2 = null;

  const record = (name, passed, details = '') => {
    results.push({ name, status: passed ? 'PASS' : 'FAIL', details });
    console.log(`[${passed ? 'PASS' : 'FAIL'}] ${name}${details ? ` -> ${details}` : ''}`);
  };

  try {
    // 1. Register temporary QA user
    const reg = await apiRequest('/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'QA Socket Tester',
        email: TEST_EMAIL,
        password: 'password123',
      }),
    });
    const token = reg.data.token;
    const authHeaders = {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    };
    record('Setup temporary QA user', reg.status === 201 && Boolean(token), `status=${reg.status}`);

    // 2. Reject missing token
    try {
      await connectSocket(null);
      record('Reject Socket.IO without token', false, 'Unexpectedly connected');
    } catch (err) {
      record('Reject Socket.IO without token', true, err.message);
    }

    // 3. Reject invalid token
    try {
      await connectSocket('invalid.token.value');
      record('Reject Socket.IO with invalid token', false, 'Unexpectedly connected');
    } catch (err) {
      record('Reject Socket.IO with invalid token', true, err.message);
    }

    // 4. Reject expired token
    const expiredToken = jwt.sign(
      { userId: reg.data.user.id, name: 'QA Socket Tester', email: TEST_EMAIL },
      process.env.JWT_SECRET,
      { expiresIn: -10 }
    );
    try {
      await connectSocket(expiredToken);
      record('Reject Socket.IO with expired token', false, 'Unexpectedly connected');
    } catch (err) {
      record('Reject Socket.IO with expired token', true, err.message);
    }

    // 5. Connect two authenticated Socket.IO clients
    client1 = await connectSocket(token);
    client2 = await connectSocket(token);
    record(
      'Connect two authenticated Socket.IO clients',
      client1.connected && client2.connected,
      `client1=${client1.id}, client2=${client2.id}`
    );

    // 6. Test equipment:created
    const p1Created = waitForEvent(client1, 'equipment:created');
    const p2Created = waitForEvent(client2, 'equipment:created');
    const createRes = await apiRequest('/api/equipment', {
      method: 'POST',
      headers: authHeaders,
      body: JSON.stringify({
        name: 'QA EyeROV ROV-X1',
        type: 'Underwater ROV',
        status: 'Available',
      }),
    });
    createdEquipmentId = createRes.data?.equipment?.id;
    const [evt1Created, evt2Created] = await Promise.all([p1Created, p2Created]);
    record(
      'Broadcast equipment:created to both clients',
      createRes.status === 201 &&
        evt1Created?.equipment?.id === createdEquipmentId &&
        evt2Created?.equipment?.name === 'QA EyeROV ROV-X1',
      `id=${createdEquipmentId}`
    );

    // 7. Test equipment:updated
    const p1Updated = waitForEvent(client1, 'equipment:updated');
    const p2Updated = waitForEvent(client2, 'equipment:updated');
    const updateRes = await apiRequest(`/api/equipment/${createdEquipmentId}`, {
      method: 'PUT',
      headers: authHeaders,
      body: JSON.stringify({
        name: 'QA EyeROV ROV-X1 Pro',
        type: 'Inspection ROV',
        status: 'In Use',
      }),
    });
    const [evt1Updated, evt2Updated] = await Promise.all([p1Updated, p2Updated]);
    record(
      'Broadcast equipment:updated to both clients',
      updateRes.status === 200 &&
        evt1Updated?.equipment?.name === 'QA EyeROV ROV-X1 Pro' &&
        evt2Updated?.equipment?.type === 'Inspection ROV',
      `name=${evt2Updated?.equipment?.name}`
    );

    // 8. Test equipment:statusUpdated
    const p1Status = waitForEvent(client1, 'equipment:statusUpdated');
    const p2Status = waitForEvent(client2, 'equipment:statusUpdated');
    const statusRes = await apiRequest(`/api/equipment/${createdEquipmentId}/status`, {
      method: 'PATCH',
      headers: authHeaders,
      body: JSON.stringify({ status: 'Under Maintenance' }),
    });
    const [evt1Status, evt2Status] = await Promise.all([p1Status, p2Status]);
    record(
      'Broadcast equipment:statusUpdated to both clients',
      statusRes.status === 200 &&
        evt1Status?.equipment?.status === 'Under Maintenance' &&
        evt2Status?.equipment?.status === 'Under Maintenance',
      `status=${evt2Status?.equipment?.status}`
    );

    // 9. Ensure failed API calls do NOT emit events
    let unexpectedCount = 0;
    const onUnexpected = () => {
      unexpectedCount += 1;
    };
    const events = [
      'equipment:created',
      'equipment:updated',
      'equipment:statusUpdated',
      'equipment:deleted',
    ];
    events.forEach((evt) => {
      client1.on(evt, onUnexpected);
      client2.on(evt, onUnexpected);
    });

    const badStatusRes = await apiRequest(`/api/equipment/${createdEquipmentId}/status`, {
      method: 'PATCH',
      headers: authHeaders,
      body: JSON.stringify({ status: 'Broken' }),
    });
    await new Promise((r) => setTimeout(r, 350));

    events.forEach((evt) => {
      client1.off(evt, onUnexpected);
      client2.off(evt, onUnexpected);
    });
    record(
      'Do not emit Socket.IO events on failed API request',
      badStatusRes.status === 400 && unexpectedCount === 0,
      `apiStatus=${badStatusRes.status}, unexpectedEvents=${unexpectedCount}`
    );

    // 10. Test equipment:deleted
    const p1Deleted = waitForEvent(client1, 'equipment:deleted');
    const p2Deleted = waitForEvent(client2, 'equipment:deleted');
    const deleteRes = await apiRequest(`/api/equipment/${createdEquipmentId}`, {
      method: 'DELETE',
      headers: authHeaders,
    });
    const [evt1Deleted, evt2Deleted] = await Promise.all([p1Deleted, p2Deleted]);
    record(
      'Broadcast equipment:deleted to both clients',
      deleteRes.status === 200 &&
        evt1Deleted?.deletedId === createdEquipmentId &&
        evt2Deleted?.deletedId === createdEquipmentId,
      `deletedId=${evt2Deleted?.deletedId}`
    );
    createdEquipmentId = null;

    // 11. Test clean disconnect
    const disconnectedPromise = new Promise((resolve) => {
      client1.once('disconnect', (reason) => resolve(reason));
    });
    client1.disconnect();
    const disconnectReason = await disconnectedPromise;
    record('Socket.IO clean disconnect', Boolean(disconnectReason), `reason=${disconnectReason}`);
  } finally {
    if (client1) client1.close();
    if (client2) client2.close();
    if (createdEquipmentId) {
      await pool.query('DELETE FROM equipment WHERE id = $1', [createdEquipmentId]).catch(() => {});
    }
    await pool.query('DELETE FROM users WHERE email = $1', [TEST_EMAIL]).catch(() => {});
    await pool.end();
  }

  const failed = results.filter((r) => r.status === 'FAIL');
  if (failed.length > 0) {
    process.exitCode = 1;
  }
}

runTests().catch((err) => {
  console.error('Socket test runner error:', err.message);
  process.exit(1);
});
