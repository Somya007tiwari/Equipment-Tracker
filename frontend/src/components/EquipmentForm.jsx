import { useEffect, useState } from 'react';

const STATUS_OPTIONS = ['Available', 'In Use', 'Under Maintenance'];

function EquipmentForm({ editingItem, onSubmit, onCancelEdit, isSubmitting }) {
  const [name, setName] = useState('');
  const [type, setType] = useState('');
  const [status, setStatus] = useState('Available');
  const [validationError, setValidationError] = useState('');

  useEffect(() => {
    if (editingItem) {
      setName(editingItem.name);
      setType(editingItem.type);
      setStatus(editingItem.status);
    } else {
      setName('');
      setType('');
      setStatus('Available');
    }
    setValidationError('');
  }, [editingItem]);

  async function handleSubmit(event) {
    event.preventDefault();
    const trimmedName = name.trim();
    const trimmedType = type.trim();

    if (!trimmedName) {
      setValidationError('Equipment name is required.');
      return;
    }
    if (!trimmedType) {
      setValidationError('Equipment type is required.');
      return;
    }

    setValidationError('');
    const success = await onSubmit({
      name: trimmedName,
      type: trimmedType,
      status,
    });

    if (success && !editingItem) {
      setName('');
      setType('');
      setStatus('Available');
    }
  }

  return (
    <section className="card">
      <div className="card__header">
        <h2 className="card__title">
          {editingItem ? `Edit Equipment #${editingItem.id}` : 'Add New Equipment'}
        </h2>
        {editingItem && (
          <button
            type="button"
            className="btn btn--outline btn--sm"
            onClick={onCancelEdit}
            disabled={isSubmitting}
          >
            Cancel Edit
          </button>
        )}
      </div>

      {validationError && <div className="alert alert--error">{validationError}</div>}

      <form className="equipment-form" onSubmit={handleSubmit}>
        <div className="form-group">
          <label htmlFor="equipment-name">Equipment Name</label>
          <input
            id="equipment-name"
            type="text"
            placeholder="e.g., EyeROV TUNA-01"
            value={name}
            onChange={(e) => setName(e.target.value)}
            disabled={isSubmitting}
            maxLength={150}
            required
          />
        </div>

        <div className="form-group">
          <label htmlFor="equipment-type">Equipment Type</label>
          <input
            id="equipment-type"
            type="text"
            placeholder="e.g., Underwater ROV, Sonar, Tether"
            value={type}
            onChange={(e) => setType(e.target.value)}
            disabled={isSubmitting}
            maxLength={100}
            required
          />
        </div>

        <div className="form-group">
          <label htmlFor="equipment-status">Status</label>
          <select
            id="equipment-status"
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            disabled={isSubmitting}
          >
            {STATUS_OPTIONS.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </div>

        <div className="equipment-form__actions">
          <button type="submit" className="btn btn--primary" disabled={isSubmitting}>
            {isSubmitting
              ? 'Saving...'
              : editingItem
                ? 'Save Changes'
                : 'Add Equipment'}
          </button>
        </div>
      </form>
    </section>
  );
}

export default EquipmentForm;
