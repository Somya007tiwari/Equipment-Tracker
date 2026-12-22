import { useEffect, useState } from 'react';
import EquipmentForm from '../components/EquipmentForm';
import EquipmentTable from '../components/EquipmentTable';
import Navbar from '../components/Navbar';
import Sidebar from '../components/Sidebar';
import StatCard from '../components/StatCard';
import { authApi, equipmentApi, getToken } from '../services/api';
import { connectSocket, disconnectSocket } from '../services/socket';

function Dashboard({ user, onLogout, onSessionExpired }) {
  const [equipmentList, setEquipmentList] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [busyId, setBusyId] = useState(null);
  const [editingItem, setEditingItem] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [errorMessage, setErrorMessage] = useState('');
  const [feedbackMessage, setFeedbackMessage] = useState('');
  const [isSocketConnected, setIsSocketConnected] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  function handleApiError(error, fallbackMessage) {
    if (error.status === 401) {
      onSessionExpired();
      return;
    }
    setErrorMessage(error.message || fallbackMessage);
  }

  useEffect(() => {
    let isMounted = true;

    async function loadDashboardData() {
      setIsLoading(true);
      setErrorMessage('');

      try {
        await authApi.getMe();
        const data = await equipmentApi.getAll();
        if (isMounted) {
          setEquipmentList(data.equipment || []);
        }
      } catch (error) {
        if (isMounted) {
          handleApiError(error, 'Failed to load equipment.');
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    }

    loadDashboardData();

    const token = getToken();
    const socket = connectSocket(token);

    if (socket) {
      const handleConnect = () => setIsSocketConnected(true);
      const handleDisconnect = () => setIsSocketConnected(false);

      const handleCreated = ({ equipment }) => {
        if (!equipment) return;
        setEquipmentList((prev) => {
          if (prev.some((item) => item.id === equipment.id)) {
            return prev;
          }
          return [equipment, ...prev];
        });
      };

      const handleUpdated = ({ equipment }) => {
        if (!equipment) return;
        setEquipmentList((prev) =>
          prev.map((item) => (item.id === equipment.id ? equipment : item))
        );
      };

      const handleDeleted = ({ deletedId }) => {
        setEquipmentList((prev) => prev.filter((item) => item.id !== deletedId));
        setEditingItem((current) => (current?.id === deletedId ? null : current));
      };

      socket.on('connect', handleConnect);
      socket.on('disconnect', handleDisconnect);
      socket.on('equipment:created', handleCreated);
      socket.on('equipment:updated', handleUpdated);
      socket.on('equipment:statusUpdated', handleUpdated);
      socket.on('equipment:deleted', handleDeleted);

      return () => {
        isMounted = false;
        socket.off('connect', handleConnect);
        socket.off('disconnect', handleDisconnect);
        socket.off('equipment:created', handleCreated);
        socket.off('equipment:updated', handleUpdated);
        socket.off('equipment:statusUpdated', handleUpdated);
        socket.off('equipment:deleted', handleDeleted);
        disconnectSocket();
      };
    }

    return () => {
      isMounted = false;
    };
  }, []);

  async function handleFormSubmit(formValues) {
    setIsSubmitting(true);
    setErrorMessage('');
    setFeedbackMessage('');

    try {
      if (editingItem) {
        const data = await equipmentApi.update(editingItem.id, formValues);
        setEquipmentList((prev) =>
          prev.map((item) => (item.id === data.equipment.id ? data.equipment : item))
        );
        setEditingItem(null);
        setFeedbackMessage(`Updated "${data.equipment.name}".`);
      } else {
        const data = await equipmentApi.create(formValues);
        setEquipmentList((prev) => {
          if (prev.some((item) => item.id === data.equipment.id)) {
            return prev;
          }
          return [data.equipment, ...prev];
        });
        setFeedbackMessage(`Added "${data.equipment.name}".`);
      }
      return true;
    } catch (error) {
      handleApiError(error, 'Failed to save equipment.');
      return false;
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleStatusChange(id, newStatus) {
    setBusyId(id);
    setErrorMessage('');
    setFeedbackMessage('');

    try {
      const data = await equipmentApi.updateStatus(id, newStatus);
      setEquipmentList((prev) =>
        prev.map((item) => (item.id === data.equipment.id ? data.equipment : item))
      );
      setFeedbackMessage(`Status changed to "${data.equipment.status}".`);
    } catch (error) {
      handleApiError(error, 'Failed to update equipment status.');
    } finally {
      setBusyId(null);
    }
  }

  async function handleDelete(item) {
    const confirmed = window.confirm(`Delete "${item.name}"? This action cannot be undone.`);
    if (!confirmed) {
      return;
    }

    setBusyId(item.id);
    setErrorMessage('');
    setFeedbackMessage('');

    try {
      await equipmentApi.remove(item.id);
      setEquipmentList((prev) => prev.filter((eq) => eq.id !== item.id));
      if (editingItem?.id === item.id) {
        setEditingItem(null);
      }
      setFeedbackMessage(`Deleted "${item.name}".`);
    } catch (error) {
      handleApiError(error, 'Failed to delete equipment.');
    } finally {
      setBusyId(null);
    }
  }

  function handleLogoutClick() {
    disconnectSocket();
    onLogout();
  }

  const totalCount = equipmentList.length;
  const availableCount = equipmentList.filter((item) => item.status === 'Available').length;
  const inUseCount = equipmentList.filter((item) => item.status === 'In Use').length;
  const maintenanceCount = equipmentList.filter(
    (item) => item.status === 'Under Maintenance'
  ).length;

  const filteredEquipment = equipmentList.filter((item) => {
    const matchesSearch = item.name.toLowerCase().includes(searchQuery.trim().toLowerCase());
    const matchesStatus = statusFilter === 'All' || item.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const hasActiveFilter = searchQuery.trim() !== '' || statusFilter !== 'All';

  return (
    <div className="app-shell">
      <Sidebar
        activeFilter={statusFilter}
        onSelectFilter={setStatusFilter}
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
      />

      <div className="app-main">
        <Navbar
          userName={user?.name || 'Engineer'}
          isSocketConnected={isSocketConnected}
          onLogout={handleLogoutClick}
          onToggleSidebar={() => setIsSidebarOpen((open) => !open)}
        />

        <main className="dashboard-content">
          {errorMessage && <div className="alert alert--error">{errorMessage}</div>}
          {feedbackMessage && <div className="alert alert--success">{feedbackMessage}</div>}

          <section className="stats-grid" aria-label="Equipment summary statistics">
            <StatCard label="Total Equipment" value={totalCount} variant="total" />
            <StatCard label="Available Equipment" value={availableCount} variant="available" />
            <StatCard label="Equipment In Use" value={inUseCount} variant="in-use" />
            <StatCard
              label="Under Maintenance"
              value={maintenanceCount}
              variant="maintenance"
            />
          </section>

          <EquipmentForm
            editingItem={editingItem}
            onSubmit={handleFormSubmit}
            onCancelEdit={() => setEditingItem(null)}
            isSubmitting={isSubmitting}
          />

          <section className="card">
            <div className="card__header card__header--wrap">
              <h2 className="card__title">Equipment Inventory ({filteredEquipment.length})</h2>

              <div className="filter-bar">
                <input
                  type="text"
                  className="filter-bar__search"
                  placeholder="Search by equipment name..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  aria-label="Search by equipment name"
                />

                <select
                  className="filter-bar__select"
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  aria-label="Filter by status"
                >
                  <option value="All">All Statuses</option>
                  <option value="Available">Available</option>
                  <option value="In Use">In Use</option>
                  <option value="Under Maintenance">Under Maintenance</option>
                </select>

                {hasActiveFilter && (
                  <button
                    type="button"
                    className="btn btn--outline btn--sm"
                    onClick={() => {
                      setSearchQuery('');
                      setStatusFilter('All');
                    }}
                  >
                    Clear Filters
                  </button>
                )}
              </div>
            </div>

            {isLoading ? (
              <div className="loading-state">Loading equipment from database...</div>
            ) : (
              <EquipmentTable
                equipmentList={filteredEquipment}
                onEdit={(item) => setEditingItem(item)}
                onDelete={handleDelete}
                onStatusChange={handleStatusChange}
                busyId={busyId}
              />
            )}
          </section>
        </main>
      </div>
    </div>
  );
}

export default Dashboard;
