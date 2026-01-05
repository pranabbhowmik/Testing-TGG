import React, { createContext, useContext, useState } from "react";

const GeofenceContext = createContext();

export const GeofenceProvider = ({ children }) => {
  const [selectedGeofence, setSelectedGeofence] = useState(null);
  return (
    <GeofenceContext.Provider value={{ selectedGeofence, setSelectedGeofence }}>
      {children}
    </GeofenceContext.Provider>
  );
};

export const useGeofence = () => useContext(GeofenceContext);
