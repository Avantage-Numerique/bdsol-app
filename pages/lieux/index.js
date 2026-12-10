import React, { useCallback, useEffect, useState } from "react";

import styles from "./Lieux.module.scss";

//components
import PageHeader from "@/src/layouts/Header/PageHeader";
import Spinner from "@/src/common/widgets/spinner/Spinner";
import PageMeta from "@/src/common/PageMeta/PageMeta";
import { Breadcrumbs } from "@/common/Breadcrumbs/Breadcrumbs";
import AppRoutes from "@/src/Routing/AppRoutes";
import EntitiesGrid from "@/DataTypes/Entity/layouts/EntitiesGrid";

//Costum hooks
import { useHttpClient } from "@/src/hooks/http-hook";

//Utils
import { useMessages } from "@/src/common/UserNotifications/Message/MessageProvider";
import { lang } from "@/src/common/Data/GlobalConstants";

import { getTitle } from "@/DataTypes/MetaData/MetaTitle";
import { getType, TYPE_PLACE } from "@/DataTypes/Entity/Types";
import MapWrapper from "@/src/map/MapWrapper";
import MapPOI from "@/src/common/Data/MapPOI";

const PlacesPage = () => {
    const [placeList, setPlaceList] = useState([]);

    //Import the authentication context to make sure the user is well connected
    // const auth = useAuth();

    //Extract the functions inside useHttpClient
    const { isLoading, sendRequest } = useHttpClient();

    //Import message context
    const msg = useMessages();

    const type = getType(TYPE_PLACE);

    /* 
        Fetch data  
    */
    const fetchData = async () => {
        //Send the request with the specialized hook
        const placeResponse = await sendRequest("/places/list", "POST", JSON.stringify({ data: { sort: "desc" } }), {
            "Content-Type": "application/json",
        });

        //If positive
        if (!placeResponse.error) {
            setPlaceList(placeResponse.data);
        } else {
            msg.addMessage({
                text: "Une erreur est survenue et nous n'arrivons pas à afficher les fiches de lieux. Veuillez réessayer.",
                theme: "negative",
            });
        }
    };

    useEffect(() => {
        // NOTE : faux positif
        // eslint-disable-next-line react-hooks/set-state-in-effect
        fetchData();
    }, []);

    const getLabelGenerator = useCallback((param, query) => {
        return {
            lieux: lang.Places,
        }[param];
    }, []);

    const breadcrumbsLabels = {
        lieux: lang.Places,
    };

    return (
        <div>
            <PageMeta title={getTitle([type.labelPlural])} description={lang.places__description} />

            <PageHeader
                bg={"bg-primary-lighter"}
                textColor={"text-white"}
                title={"Consulter les lieux"}
                description="Les lieux listés peuvent être liés à des événements, des organisations ou d'autre entité du milieu culturel."
            >
                <Breadcrumbs
                    className={"pt-2"}
                    route={AppRoutes.places}
                    labels={breadcrumbsLabels}
                    getLabelGenerator={getLabelGenerator}
                />
            </PageHeader>

            <section className={`${styles["full-width-section"]}`}>
                <MapWrapper
                    className=""
                    height="75vh"
                    locationList={placeList}

                    centerAt={MapPOI.qc.coords}
                    zoom={MapPOI.qc.zoom}
                />
            </section>

            <div className="container">
                <div className="row my-4 py-4">
                    {/* Feed section */}
                    <section className="col col-12 col-md-9">
                        <div className="position-relative row row-cols-1 row-cols-sm-2 row-cols-xl-3">
                            {/* Loading state : If loading is on and there is no feed */}
                            {isLoading && (
                                <div className={"home-page__feed-section--spinner-container"}>
                                    <div>
                                        <Spinner reverse />
                                    </div>
                                    <p>
                                        <strong>{lang.loadingData}</strong>
                                    </p>
                                </div>
                            )}

                            {/* If there is no loading state and no feed, go on that by default */}
                            {placeList.length === 0 && !isLoading && (
                                <div>
                                    <h5>{lang.noResult}</h5>
                                </div>
                            )}
                        </div>

                        {/*  Show the feed in the EntitiesGrid component. It manages an empty list in it, but it make it more readable to show it here too */}
                        {placeList.length > 0 && !isLoading && (
                            <EntitiesGrid
                                className="position-relative row row-cols-1 row-cols-sm-2 row-cols-xl-3"
                                feed={placeList}
                            />
                        )}
                    </section>
                </div>
            {isDev && (
                <details>
                    <summary>Visualisation des ConsultData en dev mode</summary>
                    <pre>{JSON.stringify(consultData, null, 2)}</pre>
                </details>
            )}
        </div>
    );
};

export default PlacesPage;
