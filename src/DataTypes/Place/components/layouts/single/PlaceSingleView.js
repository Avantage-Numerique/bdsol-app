import { useEffect, useState } from "react";

//Utils
import { lang } from "@/src/common/Data/GlobalConstants";

//Component
import SingleBase from "@/src/DataTypes/common/layouts/single/SingleBase";
import SingleBaseHeader from "@/src/DataTypes/common/layouts/single/defaultSections/SingleBaseHeader";
import Place from "../../../models/Place";
import SanitizedInnerHtml from "@/src/utils/SanitizedInnerHtml";
import SingleInfo from "@/src/DataTypes/common/layouts/SingleInfo/SingleInfo";
import { SingleEntityMeta } from "@/src/DataTypes/Meta/components/SingleEntityMeta";
import SingleBaseProgressBar from "@/src/DataTypes/common/layouts/single/defaultSections/SingleBaseProgressBar/SingleBaseProgressBar";
import { removeTagsFromString } from "@/src/helpers/html";
import MapWrapper from "@/src/map/MapWrapper";
import SearchTag from "@/src/common/Components/SearchTag";
import { SupererogatorySection } from "@/src/common/Components/SupererogatorySection/SupererogatorySection";
import SingleBaseCTA from "@/src/DataTypes/common/layouts/single/defaultSections/SingleBaseCTA";

//Styling
import styles from "./PlaceSingleView.module.scss";
import EntitiesTagGrid from "@/src/DataTypes/Entity/layouts/EntitiesTagGrid";

const PlaceSingleView = ({ data }) => {
    const model = new Place(data);

    const { organisations, events } = data;

    const breadcrumbLabels = {
        lieux: lang.Places,
        slug: model.breadcrumbTitle,
    };

    const [breadCrumb, setBreadCrumb] = useState({
        route: model.singleRoute,
        labels: breadcrumbLabels,
    });

    useEffect(() => {
        setBreadCrumb({
            route: model.singleRoute,
            labels: breadcrumbLabels,
        });
    }, [model.title]);

    const header = (
        <SingleBaseHeader
            title={<SanitizedInnerHtml tag={"h1"} className="text-white">{`${model.title}`}</SanitizedInnerHtml>}
            subtitle={
                <div className="d-text mt-4">
                    {model?.postalAddress?.address && (
                        <i>
                            <p className="text-white fs-4 mb-0">
                                {model?.postalAddress?.address}
                                {model?.postalAddress?.address && model?.postalAddress?.city && <span>,</span>}
                            </p>
                        </i>
                    )}
                    {model?.postalAddress?.city && (
                        <i>
                            <p className="text-white fs-4">{model?.postalAddress?.city}</p>
                        </i>
                    )}
                </div>
            }
            mainImage={model.mainImage}
            entity={model}
            ctaSection={<SingleBaseCTA model={model} />}
        />
    );

    const FullWidthContent = (
        <>
            <SingleInfo title={lang.about} NAMessage="Aucune description n'est disponible pour le moment.">
                {removeTagsFromString(model.description) && (
                    <SanitizedInnerHtml>{model.description}</SanitizedInnerHtml>
                )}
            </SingleInfo>
        </>
    );

    const contentColumnLeft = (
        <>
            <SingleInfo title={lang.postalAddress} cardLayout>
                <ul className={`${styles["main-coordinate-list"]}`}>
                    {/* address x2 (in subtitle) */}
                    <li className={`${styles["coordinate"]}`}>
                        <div className={`${styles["coordinate__title"]}`}>{lang.address} :</div>
                        <div className={`${styles["coordinate__data"]}`}>
                            {model?.postalAddress?.address ? model.postalAddress.address : " - "}
                        </div>
                    </li>

                    {/* city x2 (in subtitle) */}
                    <li className={`${styles["coordinate"]}`}>
                        <div className={`${styles["coordinate__title"]}`}>{lang.city} :</div>
                        <div className={`${styles["coordinate__data"]}`}>
                            {model?.postalAddress?.city ? model.postalAddress.city : " - "}
                        </div>
                    </li>

                    {/* postalCode */}
                    <li className={`${styles["coordinate"]}`}>
                        <div className={`${styles["coordinate__title"]}`}>{lang.postalCode} :</div>
                        <div className={`${styles["coordinate__data"]}`}>
                            {model?.postalAddress?.postalCode ? model.postalAddress.postalCode : " - "}
                        </div>
                    </li>

                    {/* province */}
                    <li className={`${styles["coordinate"]}`}>
                        <div className={`${styles["coordinate__title"]}`}>{lang.province} :</div>
                        <div className={`${styles["coordinate__data"]}`}>
                            {model?.postalAddress?.province ? model.postalAddress.province : " - "}
                        </div>
                    </li>

                    {/* country */}
                    <li className={`${styles["coordinate"]}`}>
                        <div className={`${styles["coordinate__title"]}`}>{lang.country} :</div>
                        <div className={`${styles["coordinate__data"]}`}>
                            {model?.postalAddress?.country ? model.postalAddress.country : " - "}
                        </div>
                    </li>
                </ul>
            </SingleInfo>
            <SingleInfo title="Informations supplémentaires" cardLayout>
                <ul className={`${styles["main-coordinate-list"]}`}>
                    {/* mrc */}
                    <li className={`${styles["coordinate"]}`}>
                        <div className={`${styles["coordinate__title"]}`}>{lang.mrc} :</div>
                        <div className={`${styles["coordinate__data"]}`}>
                            {model?.postalAddress?.mrc ? model.postalAddress.mrc : " - "}
                        </div>
                    </li>

                    {/* region */}
                    <li className={`${styles["coordinate"]}`}>
                        <div className={`${styles["coordinate__title"]}`}>{lang.region} :</div>
                        <div className={`${styles["coordinate__data"]}`}>
                            {model?.postalAddress?.region ? model.postalAddress.region : " - "}
                        </div>
                    </li>

                    {/* longitude */}
                    <li className={`${styles["coordinate"]}`}>
                        <div className={`${styles["coordinate__title"]}`}>{lang.longitude} :</div>
                        <div className={`${styles["coordinate__data"]}`}>
                            {model?.longitude ? model.longitude : " - "}
                        </div>
                    </li>

                    {/* latitude */}
                    <li className={`${styles["coordinate"]}`}>
                        <div className={`${styles["coordinate__title"]}`}>{lang.latitude} :</div>
                        <div className={`${styles["coordinate__data"]}`}>
                            {model?.latitude ? model.latitude : " - "}
                        </div>
                    </li>
                </ul>
            </SingleInfo>

            {organisations.length > 0 && (
                <SingleInfo
                    title={`${lang.plural(lang.locationOfOrganisation, lang.locationOfOrganisations, organisations.length)}`}
                >
                    <EntitiesTagGrid feed={organisations} />
                </SingleInfo>
            )}

            {events.length > 0 && (
                <SingleInfo
                    title={`${lang.plural(lang.locationOfThisEvent, lang.locationOfTheseEvents, events.length)}`}
                >
                    <EntitiesTagGrid feed={events} />
                </SingleInfo>
            )}
        </>
    );
    const contentColumnRight = (
        <>
            {/* placeType */}
            <SingleInfo
                title={lang.placeType}
                NAMessage="Aucun type de lieu n'est précisé pour le moment."
                displayCondition={model.placeType.length > 0}
                cardLayout
            >
                {model.placeType != [] && <SearchTag list={model.placeType} />}
            </SingleInfo>

            {model?.latitude && model?.longitude ? (
                <MapWrapper
                    className="rounded overflow-clip"
                    height="15lh"
                    locationList={[model]}
                    centerAt={[model.latitude, model.longitude]}
                    zoomControl={false}
                />
            ) : (
                <SingleInfo
                    title="Carte"
                    NAMessage="Coordonnées géographiques non définies."
                    displayCondition={model.latitude && model.longitude}
                />
            )}
        </>
    );

    {
        /*********** Footer section ***********/
    }
    const Footer = (
        <>
            <SupererogatorySection model={model} />

            {(model.createdAt || model.updatedAt || model.meta) && (
                <SingleInfo title={lang.entityMetadata} className="pt-3">
                    {/*********** Entity data ***********/}
                    <SingleEntityMeta createdAt={model.createdAt} updatedAt={model.updatedAt} meta={model.meta} />
                </SingleInfo>
            )}
        </>
    );

    {
        /*********** Bottom section ***********/
    }
    const SinglePageBottom = (
        <SingleBaseProgressBar
            dataList={[
                { data: model.title },
                { data: model?.postalAddress?.address },
                { data: model?.postalAddress?.city },
                {
                    data: model.description,
                    validationFunction: (value) => (removeTagsFromString(value) ? true : false),
                },
                { data: model?.postalAddress?.postalCode },
                { data: model?.postalAddress?.province },
                { data: model?.postalAddress?.country },
                { data: model?.postalAddress?.mrc },
                { data: model?.postalAddress?.region },
                { data: model?.longitude },
                { data: model?.latitude },
                { data: model.mainImage.isDefault, validationFunction: (value) => !value },
            ]}
            buttonText={lang.contributeButtonLabel}
            buttonLink={model.singleEditLink}
        />
    );

    return (
        <>
            <SingleBase
                breadCrumb={breadCrumb}
                header={header}
                fullWidthContent={FullWidthContent}
                contentColumnLeft={contentColumnLeft}
                contentColumnRight={contentColumnRight}
                footer={Footer}
                singlePageBottom={SinglePageBottom}
                model={model}
            />
        </>
    );
};
export default PlaceSingleView;
