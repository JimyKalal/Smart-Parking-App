import { NativeModules } from 'react-native';

const { ParkingWidgetModule } = NativeModules;

export interface WidgetData {
    zoneName?: string;
    spotNumber?: string;
    vehicleNumber?: string;
    endTime?: number; // timestamp in ms
    isAdmin?: boolean;
    revenue?: string;
    activeBookings?: number;
}

export const WidgetService = {
    /**
     * Update the Android Home Screen Widget with active booking data.
     * Pass null to clear the widget state.
     */
    update: (data: WidgetData | null) => {
        if (!ParkingWidgetModule) {
            console.warn('ParkingWidgetModule not found. Native widget might not be implemented.');
            return;
        }

        try {
            ParkingWidgetModule.updateWidgetData(data);
            console.log('Widget data updated:', data);
        } catch (error) {
            console.error('Error updating widget:', error);
        }
    }
};
