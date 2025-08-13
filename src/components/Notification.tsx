import React, { useEffect } from 'react';
import Icon from './Icon';
import styles from './Notification.module.css';

interface NotificationProps {
  message: string;
  type: 'success' | 'error' | 'info' | 'confirm';
  isVisible: boolean;
  onClose: () => void;
  onConfirm?: () => void;
  duration?: number;
}

const Notification: React.FC<NotificationProps> = ({
  message,
  type,
  isVisible,
  onClose,
  onConfirm,
  duration = 4500,
}) => {
  useEffect(() => {
    if (isVisible && type !== 'confirm') {
      const timer = setTimeout(() => {
        onClose();
      }, duration);

      return () => clearTimeout(timer);
    }
  }, [isVisible, type, duration, onClose]);

  if (!isVisible) return null;

  const getIcon = () => {
    switch (type) {
      case 'success':
        return <Icon name="check" size={24} color="green" />;
      case 'error':
        return <Icon name="close" size={24} color="red" />;
      case 'info':
        return <Icon name="info" size={24} color="blue" />;
      case 'confirm':
        return <Icon name="warning" size={24} color="yellow" />;
      default:
        return <Icon name="info" size={24} color="blue" />;
    }
  };

  const handleConfirm = () => {
    if (onConfirm) {
      onConfirm();
    }
    onClose();
  };

  return (
    <div className={styles['notification-overlay']}>
      <div className={`${styles.notification} ${styles[`notification-${type}`]}`}>
        <div className={styles['notification-content']}>
          <div className={styles['notification-icon']}>{getIcon()}</div>
          <div className={styles['notification-message']}>{message}</div>
        </div>

        {type === 'confirm' ? (
          <div className={styles['notification-actions']}>
            <button onClick={handleConfirm} className={styles['confirm-btn']}>
              Ja
            </button>
            <button onClick={onClose} className={styles['cancel-btn']}>
              Nej
            </button>
          </div>
        ) : (
          <button onClick={onClose} className={styles['close-btn']}>
            <Icon name="close" size={16} />
          </button>
        )}
      </div>
    </div>
  );
};

export default Notification;
