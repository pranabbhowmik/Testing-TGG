import React, { useEffect, useState } from "react";
import { toast } from "react-toastify";
import {
  MdSignalWifi0Bar,
  MdSignalWifiStatusbarConnectedNoInternet4,
} from "react-icons/md";

const NetworkStatus = () => {
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [, setIsPoorConnection] = useState(false);
  useEffect(() => {
    const handleOnline = () => {
      setIsOnline(true);
      setIsPoorConnection(false);
      toast.dismiss();
      toast.success("Internet Connected Successfully", { autoClose: 1500 });
    };

    const handleOffline = () => {
      setIsOnline(false);
      setIsPoorConnection(false);
      toast.dismiss();
    };
    // Poor Internet Test
    const checkNetworkQuality = async () => {
      if (!navigator.onLine) return;

      const start = Date.now();
      try {
        await fetch("https://www.google.com/favicon.ico", { mode: "no-cors" });
        if (Date.now() - start > 1500) {
          setIsPoorConnection(true);
          toast.warning("Poor Internet Connection", {
            autoClose: 2000,
            className: "toast-slide-in",
          });
        }
      } catch {
        setIsPoorConnection(true);
        toast.warning("Poor Internet Connection", {
          autoClose: 2000,
          className: "toast-slide-in",
        });
      }
    };

    const interval = setInterval(checkNetworkQuality, 5000);

    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);

    return () => {
      clearInterval(interval);
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, []);

  if (!isOnline) {
    return (
      <div className="ns-overlay fade-in">
        <div className="ns-box fade-up">
          <div className="d-flex justify-content-center">
            <div
              className="bg-white p-3   w-50"
              style={{ borderRadius: "30%" }}
            >
              <img
                src="../assets/images/logo1.png"
                alt=""
                width={150}
                height={150}
              />
            </div>
          </div>

          {/* White Tower + Wifi Waves */}
          <div className="ns-icon">
            <MdSignalWifiStatusbarConnectedNoInternet4 className="tower-icon" />
          </div>

          <h1 className="ns-title">Oh ho! No internet connection</h1>
          <p className="ns-subtitle">
            Please check your network settings and try again
          </p>
        </div>
      </div>
    );
  }

  return null;
};

export default NetworkStatus;
