import { services } from "@core/lib/api";
import React, { useEffect } from "react";
import { useLocation } from "react-router-dom";

const isAutomatedBrowser = (): boolean => {
    if (typeof window === "undefined" || typeof navigator === "undefined") {
        return true;
    }
    if (navigator.webdriver) {
        return true;
    }
    const screen = window.screen;
    if (!screen || screen.width === 0 || screen.height === 0) {
        return true;
    }
    return false;
};

export const Analytics: React.FC = () => {
    const location = useLocation();

    useEffect(() => {
        if (isAutomatedBrowser()) {
            return;
        }

        let cancelled = false;

        const sendTrack = () => {
            if (cancelled) return;
            const screen = window.screen;
            const info = {
                url: location.pathname + location.search,
                host: window.location.host,
                referrer: document.referrer,
                screenWidth: screen.width,
                screenHeight: screen.height,
            };

            services().analytics.track(info).catch(() => { });
        };

        if (document.visibilityState === "visible") {
            sendTrack();
            return () => {
                cancelled = true;
            };
        }

        const onVisibilityChange = () => {
            if (document.visibilityState === "visible") {
                document.removeEventListener("visibilitychange", onVisibilityChange);
                sendTrack();
            }
        };

        document.addEventListener("visibilitychange", onVisibilityChange);
        return () => {
            cancelled = true;
            document.removeEventListener("visibilitychange", onVisibilityChange);
        };
    }, [location]);

    return null;
};
