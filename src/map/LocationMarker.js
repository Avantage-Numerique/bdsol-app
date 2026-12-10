import { useContext, useState } from "react";

import { useMapEvents } from "react-leaflet";

import { MapContext } from "./MapWrapper";
import { Popup } from "./DynamicMapParts";

//Popup latitude and longitude onClick
export function LocationMarker(props) {
    const [position, setPosition] = useState(null);

    // use of context because memoized components props get stucked to initial value (undefined)
    const setLatLng = useContext(MapContext);

    useMapEvents({
        click(e) {
            const lat = e.latlng.lat.toString();
            const lng = e.latlng.lng.toString();

            setPosition(e.latlng);

            if (setLatLng) setLatLng([lat, lng]);
        },
    });

    return position === null ? null : (
        <Popup position={position} onClose={() => setPosition(null)}>
            <div>
                {props.coordinateMsg ?? "Vous avez cliquer à"} <br />
                <strong>Latitude:</strong> {position.lat.toFixed(5)} <br />
                <strong>Longitude:</strong> {position.lng.toFixed(5)}
            </div>
        </Popup>
    );
}
