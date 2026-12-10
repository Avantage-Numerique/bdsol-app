import React, { createContext } from "react";
import { MapDynamicLoaded } from "./DynamicMapParts";

export const MapContext = createContext(null);

//Wrapper to memoize so it doesn't remount on every input update

const MapWrapper = (props) => {
    if (typeof window === "undefined") {
        return <></>;
    }

    return (
        <MapContext.Provider value={props.setLatLng}>
            <MapDynamicLoaded {...props} />
        </MapContext.Provider>
    );
};

export default React.memo(MapWrapper);
