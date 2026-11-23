import SwalRaw from 'sweetalert2/dist/sweetalert2.js';
import type { SweetAlertOptions } from 'sweetalert2';
import type { ReactSweetAlert, SweetAlert2 } from 'sweetalert2-react-content';
import withReactContent from 'sweetalert2-react-content';

import i18n from './i18n';
import { dialogButtonOrder } from './util';

export const swalContainerWrapperId = 'swal2-container-wrapper';

let Swal: SweetAlert2;
let toast: SweetAlert2;
let ReactSwal: SweetAlert2 & ReactSweetAlert;

function initSwal() {
  const commonSwalOptions: SweetAlertOptions = {
    target: `#${swalContainerWrapperId}`,
    // No show/hide animation: popups and toasts appear and disappear in place
    showClass: {
      popup: '',
      backdrop: '',
      icon: '',
    },
    hideClass: {
      popup: '',
      backdrop: '',
      icon: '',
    },
    reverseButtons: dialogButtonOrder === 'ltr',
  };

  Swal = SwalRaw.mixin({
    ...commonSwalOptions,
  });

  toast = Swal.mixin({
    ...commonSwalOptions,
    toast: true,
    width: '50vw',
    position: 'top',
    showConfirmButton: false,
    showCloseButton: true,
    timer: 5000,
    timerProgressBar: true,
    didOpen: (self) => {
      self.addEventListener('mouseenter', Swal.stopTimer);
      self.addEventListener('mouseleave', Swal.resumeTimer);
    },
  });

  ReactSwal = withReactContent(Swal);
}

initSwal();

export default function getSwal() {
  return {
    Swal,
    ReactSwal,
    toast,
  };
}

export const errorToast = (text: string) => toast.fire({
  icon: 'error',
  text,
});

export const showPlaybackFailedMessage = () => errorToast(i18n.t('Unable to playback this file. Try to convert to supported format from the menu'));
