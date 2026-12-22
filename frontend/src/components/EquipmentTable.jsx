const STATUS_OPTIONS = ['Available', 'In Use', 'Under Maintenance'];

function getStatusClass(status) {
  if (status === 'Available') return 'status-badge--available';
  if (status === 'In Use') return 'status-badge--in-use';
  return 'status-badge--maintenance';
}

function formatDate(dateString) {
  if (!dateString) return '-';
  return new Date(dateString).toLocaleDateString('en-IN', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

function EquipmentTable({ equipmentList, onEdit, onDelete, onStatusChange, busyId }) {
  if (equipmentList.length === 0) {
    return (
      <div className="empty-state">
        <p>No equipment records match your current view.</p>
      </div>
    );
  }

  return (
    <div className="table-wrapper">
      <table className="equipment-table">
        <thead>
          <tr>
            <th>ID</th>
            <th>Equipment Name</th>
            <th>Equipment Type</th>
            <th>Status</th>
            <th>Created Date</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {equipmentList.map((item) => {
            const isBusy = busyId === item.id;
            return (
              <tr key={item.id}>
                <td className="td-id">#{item.id}</td>
                <td className="td-name">{item.name}</td>
                <td>{item.type}</td>
                <td>
                  <div className="status-cell">
                    <span className={`status-badge ${getStatusClass(item.status)}`}>
                      {item.status}
                    </span>
                    <select
                      aria-label={`Change status for ${item.name}`}
                      className="status-select"
                      value={item.status}
                      disabled={isBusy}
                      onChange={(e) => onStatusChange(item.id, e.target.value)}
                    >
                      {STATUS_OPTIONS.map((statusOption) => (
                        <option key={statusOption} value={statusOption}>
                          {statusOption}
                        </option>
                      ))}
                    </select>
                  </div>
                </td>
                <td>{formatDate(item.created_at)}</td>
                <td>
                  <div className="table-actions">
                    <button
                      type="button"
                      className="btn btn--outline btn--sm"
                      onClick={() => onEdit(item)}
                      disabled={isBusy}
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      className="btn btn--danger btn--sm"
                      onClick={() => onDelete(item)}
                      disabled={isBusy}
                    >
                      {isBusy ? '...' : 'Delete'}
                    </button>
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

export default EquipmentTable;
