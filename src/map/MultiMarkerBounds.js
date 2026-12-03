import { useMap } from "react-leaflet";

export const MultiMarkerBounds = (props) => {
    const map = useMap();

    if (props?.locationList.length > 1) {
        const bounds = props?.locationList.map((location) => [location.latitude, location.longitude]);

        map.fitBounds(bounds);
        map.zoomOut(1);
    }

    return null;
};
