import React, { useCallback, useEffect, useRef, useState } from "react";

import styles from "./Place.module.scss";

//components
import PageHeader from "@/src/layouts/Header/PageHeader";
import Spinner from "@/src/common/widgets/spinner/Spinner";
import PageMeta from "@/src/common/PageMeta/PageMeta";
import { Breadcrumbs } from "@/common/Breadcrumbs/Breadcrumbs";
import AppRoutes from "@/src/Routing/AppRoutes";
import EntitiesGrid from "@/DataTypes/Entity/layouts/EntitiesGrid";

//Costum hooks
import { ORIGIN_BROWSER, ORIGIN_SERVER, useHttpClient } from "@/src/hooks/http-hook";

//Utils
import { useMessages } from "@/src/common/UserNotifications/Message/MessageProvider";
import { lang } from "@/src/common/Data/GlobalConstants";

import { getTitle } from "@/DataTypes/MetaData/MetaTitle";
import { getType, TYPE_PLACE } from "@/DataTypes/Entity/Types";
import MapWrapper from "@/src/map/MapWrapper";
import MapPOI from "@/src/common/Data/MapPOI";
import { getBadgesInfo } from "@/src/DataTypes/Badges/BadgesSection";
import { sessionContextInjector } from "@/src/authentification/session/handlers/withSession";
import { searchByType } from "@/src/hooks/useSearch";
import { paginationConfig } from "@/src/configs/PaginationConfigs";
import Pagination from "@/src/common/Pagination/Pagination";
import useConsultData, { buildPaginationMeta } from "@/src/hooks/useConsultData";
import { useNavLoading } from "@/src/Navigation/LoadingContext";
import { filters } from "@/src/filters/consultFilters";
import { useLoading } from "@/src/hooks/useLoading";
import { LoadingStates } from "@/src/common/widgets/loading/LoadingStates";
import { isDev } from "@/src/helpers/configHelper";

const PlacesPage = (props) => {
    const [placeList, setPlaceList] = useState([]);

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

    // #region PHAT_COPY_PASTE

    const [consultData, updateConsultData] = useConsultData(props, filters.get("lieux"));

    const { currentLoadingState, setCurrentLoadingState } = useLoading();

    const { setIsLoadingWTimeout, setIsLoading } = useNavLoading();

    const clearListRef = useRef(true); //for now always shows only what is fetched.
    /**
     * set a new value to the Ref clearListRef. Used by pagination to allow the load more feature (commented for now).
     * @param clearing
     */
    function updateClearList(clearing) {
        clearListRef.current = clearing;
    }

    /**
     * Not async function on click handler of the pages button from pagination componenent but need to be call in this context.
     * @param targetPage
     */
    const btnPageOnClickHandler = (targetPage) => {
        setIsLoadingWTimeout();
        sendApiListRequest(Math.abs(targetPage - 1) * paginationConfig.pageSize);
    };

    /**
     * Used in pagination to fetch on client side the new elements to feed the entitygrid. Change the consultData state to force the rerender.
     * @param directSkipNumber
     * @returns {Promise<void>}
     */
    async function sendApiListRequest(directSkipNumber = null) {
        // setIsLoading(true);
        setCurrentLoadingState(LoadingStates.LOADING); // DEPRECATED call ?

        const targetSkip = directSkipNumber ?? 0;

        const res = await searchByType(ORIGIN_BROWSER, consultData.entities[0], { skip: targetSkip });

        const list = res.data;
        let newList;

        if (clearListRef.current) {
            newList = list;
            //setClearList(false);//always set the list as is for now.
        } else {
            newList = isIterable(list) ? [...consultData.list, ...list] : [...consultData.list]; //if list is an object, put it in, or use only the entitylist
        }

        const totalCurrentCount = newList.length;
        const currentPaginiationMeta = buildPaginationMeta(res?.meta?.pagination, totalCurrentCount);

        //the csr function in useConsultData.
        updateConsultData({
            list: [...newList],
            paginationMeta: { ...currentPaginiationMeta },
            entities: [consultData.entities[0]],
        });

        // updateUrlQueryWithCurrentPage(currentPaginiationMeta);

        //setShowApplyBtn(false);//loadmore method. To be implemented later on with the new hybrid ssr + csr mode.
        setCurrentLoadingState(LoadingStates.LOADING_COMPLETE); // DEPRECATED call ?
    }

    // #endregion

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

            <Pagination
                paginationMeta={consultData.paginationMeta}
                setClearList={updateClearList}
                pageBtnClickHandler={btnPageOnClickHandler}
                loadMore={false}
            >
                <div className="py-4 position-relative">
                    {}
                    {/*  Show the feed in the EntitiesGrid component. It manages an empty list in it, but it make it more readable to show it here too */}
                    {consultData.list?.length > 0 && (
                        <EntitiesGrid
                            className={"row"}
                            columnClass={"col-12 col-sm-6 col-lg-4 col-xl-3 g-4 "}
                            feed={consultData.list}
                            badgesInfo={props.badgesInfo}
                        />
                    )}

                    {/* If there is no loading state and no feed, go on that by default */}
                    {consultData.length === 0 && (
                        <div>
                            <h5>{lang.noResult}</h5>
                        </div>
                    )}

                    {/* Loading state : If loading is on and there is no feed */}
                    {(isLoading || currentLoadingState === LoadingStates.LOADING) && (
                        <div className={"home-page__feed-section--spinner-container"}>
                            <div>
                                <Spinner reverse />
                            </div>
                            <p>
                                <strong>{lang.loadingData}</strong>
                            </p>
                        </div>
                    )}
                </div>
            </Pagination>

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

/**
 * SSR function handling the main params and all the query before the first load of the page.
 * @param params {Array} with entityFilter
 * @param query
 * @param req
 * @param res
 * @returns {Promise<{props: {pages: number, entityFilters: (*|string[]), allQueries: ({page}|*)}}>}
 */
export const dynamicRouteHandler = async ({ params, query, req, res }) => {
    const queryPage = query.page && parseInt(query.page) > 0 ? parseInt(query.page) : 1;
    const badges = await getBadgesInfo(true);

    const additionalParams = queryPage
        ? {
              skip: (queryPage - 1) * paginationConfig.pageSize, //need to adjust the skip to the db
          }
        : {};

    const ssrDataFirstLoad = await searchByType(ORIGIN_SERVER, TYPE_PLACE, additionalParams);
    return {
        props: {
            pages: queryPage,
            allQueries: query,
            ssrData: ssrDataFirstLoad,
            badgesInfo: badges,
        },
    };
};

export const getServerSideProps = sessionContextInjector(dynamicRouteHandler);
