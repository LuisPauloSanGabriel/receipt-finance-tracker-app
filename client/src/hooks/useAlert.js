import Swal from 'sweetalert2';

export const useAlert = () => {
  const getThemeColors = () => {
    const isDark = document.documentElement.getAttribute('data-bs-theme') === 'dark';
    return {
      background: isDark ? '#181b28' : '#ffffff',
      color: isDark ? '#f1f5f9' : '#0b1c30',
      confirmButtonColor: '#4648d4',
    };
  };

  const showSuccess = (title, text = '') => {
    const theme = getThemeColors();
    return Swal.fire({
      icon: 'success',
      title,
      text,
      timer: 2000,
      showConfirmButton: false,
      background: theme.background,
      color: theme.color,
    });
  };

  const showError = (title, errorOrMessage) => {
    const theme = getThemeColors();
    const message =
      errorOrMessage?.response?.data?.message ||
      errorOrMessage?.message ||
      (typeof errorOrMessage === 'string' ? errorOrMessage : 'Something went wrong.');

    return Swal.fire({
      icon: 'error',
      title,
      text: message,
      confirmButtonColor: theme.confirmButtonColor,
      background: theme.background,
      color: theme.color,
    });
  };

  const showConfirm = async (title, text, confirmButtonText = 'Yes, delete it') => {
    const theme = getThemeColors();
    const result = await Swal.fire({
      icon: 'warning',
      title,
      text,
      showCancelButton: true,
      confirmButtonColor: '#dc2626',
      cancelButtonColor: '#64748b',
      confirmButtonText,
      background: theme.background,
      color: theme.color,
    });
    return result.isConfirmed;
  };

  return { showSuccess, showError, showConfirm };
};