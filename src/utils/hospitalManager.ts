/**
 * Hospital Management Utilities
 * Provides consistent hospital selection and change event handling across the application
 */

export interface HospitalChangeEvent {
  hospitalCode: string | null;
  hospitalName?: string | null;
  timestamp: number;
}

/**
 * Get the current hospital code from session storage
 * Checks both 'hospitalCode' and 'selectedHospitalId' for backward compatibility
 */
export const getCurrentHospitalCode = (): string | null => {
  return sessionStorage.getItem('hospitalCode') || sessionStorage.getItem('selectedHospitalId') || null;
};

/**
 * Set the hospital code in session storage
 * Sets both 'hospitalCode' and 'selectedHospitalId' for backward compatibility
 */
export const setCurrentHospitalCode = (hospitalCode: string | null): void => {
  if (hospitalCode) {
    sessionStorage.setItem('hospitalCode', hospitalCode);
    sessionStorage.setItem('selectedHospitalId', hospitalCode);
  } else {
    sessionStorage.removeItem('hospitalCode');
    sessionStorage.removeItem('selectedHospitalId');
  }
};

/**
 * Dispatch a hospital change event
 * This will notify all listening components to refresh their data
 */
export const dispatchHospitalChange = (hospitalCode: string | null, hospitalName?: string | null): void => {
  const eventDetail: HospitalChangeEvent = {
    hospitalCode,
    hospitalName,
    timestamp: Date.now()
  };

  try {
    const event = new CustomEvent('hospitalChange', { detail: eventDetail });
    window.dispatchEvent(event);
    console.log('Dispatched hospitalChange event:', eventDetail);
  } catch (err) {
    console.warn('Error dispatching hospitalChange event:', err);
    // Fallback for older browsers
    const fallbackEvent = document.createEvent('Event') as Event & { detail?: HospitalChangeEvent };
    fallbackEvent.initEvent('hospitalChange', true, true);
    fallbackEvent.detail = eventDetail;
    window.dispatchEvent(fallbackEvent);
  }
};

/**
 * Hook to listen for hospital changes
 * Returns a cleanup function to remove the event listener
 */
export const addHospitalChangeListener = (
  callback: (event: CustomEvent<HospitalChangeEvent>) => void
): (() => void) => {
  const listener = callback as EventListener;
  window.addEventListener('hospitalChange', listener);
  
  return () => {
    window.removeEventListener('hospitalChange', listener);
  };
};

/**
 * Complete hospital change operation
 * Updates session storage and dispatches the change event
 */
export const changeHospital = (hospitalCode: string | null, hospitalName?: string | null): void => {
  setCurrentHospitalCode(hospitalCode);
  dispatchHospitalChange(hospitalCode, hospitalName);
  
  // Dispatch a secondary event after a small delay for reliability
  setTimeout(() => {
    dispatchHospitalChange(hospitalCode, hospitalName);
  }, 100);
};
