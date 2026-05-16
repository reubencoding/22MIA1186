/**
 * CreateNotificationForm Component
 * ----------------------------------
 * Modal/drawer form for composing a new notification.
 * Validates inputs, logs each interaction, and calls onSubmit.
 */

import React, { useState, useRef, useEffect } from 'react';
import { Log } from '../../../../../logging_middleware/index';
import type { CreateNotificationPayload, NotificationSeverity } from '../api/notificationApi';

interface CreateNotificationFormProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (payload: CreateNotificationPayload) => Promise<void>;
}

const SEVERITY_OPTIONS: { value: NotificationSeverity; label: string; color: string }[] = [
  { value: 'info',    label: 'Info',    color: '#3b82f6' },
  { value: 'success', label: 'Success', color: '#22c55e' },
  { value: 'warning', label: 'Warning', color: '#f59e0b' },
  { value: 'error',   label: 'Error',   color: '#ef4444' },
];

const INITIAL_STATE: CreateNotificationPayload = {
  title: '',
  message: '',
  severity: 'info',
};

const CreateNotificationForm: React.FC<CreateNotificationFormProps> = ({
  open,
  onClose,
  onSubmit,
}) => {
  const [form, setForm] = useState<CreateNotificationPayload>(INITIAL_STATE);
  const [errors, setErrors] = useState<Partial<Record<keyof CreateNotificationPayload, string>>>({});
  const [submitting, setSubmitting] = useState(false);
  const titleRef = useRef<HTMLInputElement>(null);

  // Auto-focus title field when modal opens
  useEffect(() => {
    if (open) {
      Log('frontend', 'debug', 'component', 'CreateNotificationForm: modal opened');
      setTimeout(() => titleRef.current?.focus(), 50);
    }
  }, [open]);

  // Close on Escape key
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && open) handleClose();
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [open]);

  const validate = (): boolean => {
    const errs: typeof errors = {};
    if (!form.title.trim()) errs.title = 'Title is required.';
    else if (form.title.trim().length < 3) errs.title = 'Title must be at least 3 characters.';
    if (!form.message.trim()) errs.message = 'Message is required.';
    else if (form.message.trim().length < 10) errs.message = 'Message must be at least 10 characters.';
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    setForm(prev => ({ ...prev, [name]: value }));
    // Clear field error on change
    if (errors[name as keyof CreateNotificationPayload]) {
      setErrors(prev => ({ ...prev, [name]: undefined }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    Log('frontend', 'info', 'component', 'CreateNotificationForm: form submitted');

    if (!validate()) {
      Log('frontend', 'warn', 'component', 'CreateNotificationForm: validation failed');
      return;
    }

    setSubmitting(true);
    try {
      await onSubmit({
        title: form.title.trim(),
        message: form.message.trim(),
        severity: form.severity,
      });
      Log('frontend', 'info', 'component', `CreateNotificationForm: notification "${form.title}" created`);
      setForm(INITIAL_STATE);
      setErrors({});
      onClose();
    } catch (err) {
      Log('frontend', 'error', 'component', `CreateNotificationForm: submit error — ${err}`);
    } finally {
      setSubmitting(false);
    }
  };

  const handleClose = () => {
    Log('frontend', 'debug', 'component', 'CreateNotificationForm: modal closed');
    setForm(INITIAL_STATE);
    setErrors({});
    onClose();
  };

  if (!open) return null;

  return (
    <div
      className="modal-overlay"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-title"
      onClick={e => { if (e.target === e.currentTarget) handleClose(); }}
    >
      <div className="modal">
        <div className="modal-header">
          <h2 id="modal-title" className="modal-title">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="modal-icon" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
            </svg>
            New Notification
          </h2>
          <button
            id="close-modal-btn"
            className="modal-close"
            onClick={handleClose}
            aria-label="Close modal"
          >
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <form id="create-notification-form" className="modal-form" onSubmit={handleSubmit} noValidate>
          {/* Title */}
          <div className="form-group">
            <label htmlFor="notif-title" className="form-label">Title *</label>
            <input
              ref={titleRef}
              id="notif-title"
              name="title"
              type="text"
              className={`form-input ${errors.title ? 'input-error' : ''}`}
              placeholder="e.g. System update available"
              value={form.title}
              onChange={handleChange}
              maxLength={100}
              aria-describedby={errors.title ? 'title-error' : undefined}
              aria-invalid={!!errors.title}
            />
            {errors.title && (
              <span id="title-error" className="field-error" role="alert">{errors.title}</span>
            )}
          </div>

          {/* Severity */}
          <div className="form-group">
            <label className="form-label">Severity *</label>
            <div className="severity-radio-group" role="group" aria-label="Notification severity">
              {SEVERITY_OPTIONS.map(opt => (
                <label
                  key={opt.value}
                  className={`severity-radio ${form.severity === opt.value ? 'selected' : ''}`}
                  style={{ '--sev-color': opt.color } as React.CSSProperties}
                >
                  <input
                    type="radio"
                    name="severity"
                    value={opt.value}
                    id={`severity-${opt.value}`}
                    checked={form.severity === opt.value}
                    onChange={handleChange}
                    className="sr-only"
                  />
                  {opt.label}
                </label>
              ))}
            </div>
          </div>

          {/* Message */}
          <div className="form-group">
            <label htmlFor="notif-message" className="form-label">Message *</label>
            <textarea
              id="notif-message"
              name="message"
              className={`form-textarea ${errors.message ? 'input-error' : ''}`}
              placeholder="Describe the notification in detail…"
              value={form.message}
              onChange={handleChange}
              rows={4}
              maxLength={500}
              aria-describedby={errors.message ? 'message-error' : undefined}
              aria-invalid={!!errors.message}
            />
            <div className="textarea-footer">
              {errors.message && (
                <span id="message-error" className="field-error" role="alert">{errors.message}</span>
              )}
              <span className="char-count">{form.message.length}/500</span>
            </div>
          </div>

          {/* Actions */}
          <div className="modal-actions">
            <button
              type="button"
              id="cancel-notification-btn"
              className="btn btn-ghost"
              onClick={handleClose}
              disabled={submitting}
            >
              Cancel
            </button>
            <button
              type="submit"
              id="submit-notification-btn"
              className="btn btn-primary"
              disabled={submitting}
            >
              {submitting ? (
                <>
                  <span className="spinner" aria-hidden="true" />
                  Sending…
                </>
              ) : (
                <>
                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="btn-icon" aria-hidden="true">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                  </svg>
                  Send Notification
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CreateNotificationForm;
