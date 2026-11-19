import { CLINIC_LOCATION } from '../constants/clinicLocation';
import { WorkingHoursConfig, DEFAULT_WORKING_HOURS_CONFIG } from '../types';
import { MehreganBaleMessengerEngine } from '../core/mehregan/MehreganBaleMessengerEngine.ts';
import type { WorkingHoursMatrixConfig } from '../core/mother/BaseModuleTypes.ts';

export interface BaleAppointmentPayload {
  baleUserId: number | string;
  baleUsername?: string;
  baleName?: string;
  messageText: string;
  petName?: string;
  species?: string;
  ownerName?: string;
  ownerPhone?: string;
}

const mehreganBaleEngine = new MehreganBaleMessengerEngine();

/**
 * Generate clinic_info.json structure for Bale Bot via Child Engine
 */
export function generateBaleClinicInfo(clinicProfile?: any) {
  return mehreganBaleEngine.generateInfoPayload({
    clinicName: clinicProfile?.clinicName || CLINIC_LOCATION.nameFa,
    address: clinicProfile?.address || CLINIC_LOCATION.address,
    phone: clinicProfile?.phone || CLINIC_LOCATION.phone,
    emergencyPhone: clinicProfile?.emergencyPhone || CLINIC_LOCATION.emergencyPhone,
    description: clinicProfile?.description,
  });
}

/**
 * Generate working_hours.json structure for Bale Bot via Child Engine
 */
export function generateBaleWorkingHours(workingConfig?: WorkingHoursConfig) {
  const cfg = (workingConfig || DEFAULT_WORKING_HOURS_CONFIG) as unknown as WorkingHoursMatrixConfig;
  return mehreganBaleEngine.generateWorkingHoursPayload(cfg);
}

/**
 * Generate menu.json structure for Bale Bot via Child Engine
 */
export function generateBaleMenuConfig(clinicName?: string) {
  return mehreganBaleEngine.generateMenuPayload(clinicName);
}

export function getBaleServiceCatalog() {
  return { categories: mehreganBaleEngine.getServiceCatalog() };
}

