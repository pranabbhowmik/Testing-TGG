// src/services/geofenceService.js

import { API_ENDPOINTS } from '../Constants/apiConstants';

// Helper to safely parse JSON or log HTML error
const safeJsonParse = async (response) => {
  const contentType = response.headers.get('content-type');
  if (contentType && contentType.includes('application/json')) {
    return await response.json();
  } else {
    const text = await response.text();
    console.error('Non-JSON response:', text);
    throw new Error(`Unexpected response: ${response.status}`);
  }
};

// Function to create a geofence
const createGeofence = async (geofenceData) => {
  try {
    const response = await fetch(API_ENDPOINTS.GEOFENCE.CREATE, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${localStorage.getItem('token')}`
      },
      body: JSON.stringify(geofenceData)
    });

    if (!response.ok) {
      const errorData = await safeJsonParse(response);
      throw new Error(errorData.message || 'Failed to create geofence');
    }

    return await safeJsonParse(response);
  } catch (error) {
    console.error('Geofence creation error:', error.message);
    throw error;
  }
};

// Function to list all geofences
const listGeofences = async () => {
  try {
    const response = await fetch(API_ENDPOINTS.GEOFENCE.LIST, {
      headers: {
        'Authorization': `Bearer ${localStorage.getItem('token')}`
      }
    });

    if (!response.ok) {
      throw new Error('Failed to fetch geofences');
    }

    return await safeJsonParse(response);
  } catch (error) {
    console.error('List geofences error:', error.message);
    throw error;
  }
};

// Function to update a geofence
const updateGeofence = async (id, geofenceData) => {
  try {
    const response = await fetch(API_ENDPOINTS.GEOFENCE.UPDATE(id), {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${localStorage.getItem('token')}`
      },
      body: JSON.stringify(geofenceData)
    });

    if (!response.ok) {
      const errorData = await safeJsonParse(response);
      throw new Error(errorData.message || 'Failed to update geofence');
    }

    return await safeJsonParse(response);
  } catch (error) {
    console.error(`Update geofence error (ID: ${id}):`, error.message);
    throw error;
  }
};

// Function to delete a geofence
const deleteGeofence = async (id) => {
  try {
    const response = await fetch(API_ENDPOINTS.GEOFENCE.DELETE(id), {
      method: 'DELETE',
      headers: {
        'Authorization': `Bearer ${localStorage.getItem('token')}`
      }
    });

    if (!response.ok) {
      throw new Error('Failed to delete geofence');
    }

    return await safeJsonParse(response);
  } catch (error) {
    console.error(`Delete geofence error (ID: ${id}):`, error.message);
    throw error;
  }
};

// Export as a service object
export const geofenceService = {
  createGeofence,
  listGeofences,
  updateGeofence,
  deleteGeofence
};
