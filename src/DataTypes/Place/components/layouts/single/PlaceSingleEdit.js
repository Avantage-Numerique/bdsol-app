import React, { useCallback, useContext, useEffect, useState, useRef, useMemo } from "react";
import Router from "next/router";

//Utils
import Place from "@/src/DataTypes/Place/models/Place";
import { lang, modes } from "@/src/common/Data/GlobalConstants";
import { getDefaultUpdateEntityMeta } from "@/src/DataTypes/Meta/EntityMeta";
import { replacePathname } from "@/src/helpers/url";

//hooks
import { useFormUtils } from "@/src/hooks/useFormUtils/useFormUtils";
import { useAuth } from "@/src/authentification/context/auth-context";
import { useRootModal } from "@/src/hooks/useModal/useRootModal";

//Components
import SingleBase from "@/src/DataTypes/common/layouts/single/SingleBase";
import SingleBaseHeader from "@/src/DataTypes/common/layouts/single/defaultSections/SingleBaseHeader";
import SubmitEntity from "@/src/DataTypes/common/Forms/SingleEdit/SubmitEntity";
import { SingleEntityMeta } from "@/src/DataTypes/Meta/components/SingleEntityMeta";
import Input from "@/src/common/FormElements/Input/Input";
import RichTextarea from "@/src/common/FormElements/RichTextArea/RichTextarea";
import SingleInfo from "@/DataTypes/common/layouts/SingleInfo/SingleInfo";
import SingleSaveEntityReminder from "@/src/DataTypes/common/layouts/SingleSaveEntityReminder/SingleSaveEntityReminder";
import SingleBeforeUnloadReminder from "@/src/DataTypes/common/layouts/SingleSaveEntityReminder/SingleBeforeUnloadReminder";

import MapWrapper from "@/src/map/MapWrapper";
import Textarea from "@/src/common/FormElements/Textarea/Textarea";
import Select2 from "@/src/common/FormElements/Select2/Select2";
import UpdateRooms from "@/src/DataTypes/common/Forms/UpdateRooms/UpdateRooms";
import SingleBaseCTA from "@/src/DataTypes/common/layouts/single/defaultSections/SingleBaseCTA";

import { useMessages } from "@/common/UserNotifications/Message/MessageProvider";
import { ShortDescription } from "@/src/DataTypes/common/layouts/ShortDescription/ShortDescription";
import { mapSingleUrl } from "@/src/DataTypes/Equipment/components/layouts/single/mapSingleUrl";
import UpdateSameAs from "@/src/DataTypes/common/Forms/UpdateSameAs/UpdateSameAs";
import Button from "@/src/common/FormElements/Button/Button";
import Icon from "@/src/common/widgets/Icon/Icon";

import styles from "./PlaceSingleView.module.scss";

const PlaceSingleEdit = ({ positiveRequestActions, ...props }) => {
    let model = new Place(props.data);

    //Extract data
    const { _id, createdAt, updatedAt, meta } = props.data;

    //Import the authentication context to make sure the user is well connected
    const auth = useAuth();

    //Save intention for SingleBeforeUnloadReminder
    const [saveIntentionState, setSaveIntentionState] = useState(false);

    const [currentMainImage, setCurrentMainImage] = useState(model.mainImage);
    const [currentModel, setCurrentModel] = useState(model);

    const updateEntityModel = useCallback(
        (rawData) => {
            model = new Place(rawData);
            setCurrentMainImage(model.mainImage);
        },
        [setCurrentModel]
    );

    const updateModelMainImage = useCallback(
        (mainImage) => {
            setCurrentMainImage(mainImage);
            model.mainImage = mainImage;
            setCurrentModel(model);
        },
        [setCurrentModel]
    );

    //Modal hook
    const modalSaveEntityReminder = useRootModal();

    const { submitRequest, formState, formTools } = useFormUtils(
        {
            name: {
                value: model.name ?? "",
                isValid: true,
            },
            description: {
                value: model.description ?? "",
                isValid: true,
            },
            shortDescription: {
                value: model.shortDescription ?? "",
                isValid: true,
            },
            address: {
                value: model?.postalAddress?.address ?? "",
                isValid: true,
            },
            city: {
                value: model?.postalAddress?.city ?? "",
                isValid: true,
            },
            region: {
                value: model?.postalAddress?.region ?? "",
                isValid: true,
            },
            mrc: {
                value: model?.postalAddress?.mrc ?? "",
                isValid: true,
            },
            province: {
                value: model?.postalAddress?.province ?? "",
                isValid: true,
            },
            postalCode: {
                value: model?.postalAddress?.postalCode ?? "",
                isValid: true,
            },
            country: {
                value: model?.postalAddress?.country ?? "",
                isValid: true,
            },
            latitude: {
                value: model?.latitude ?? "",
                isValid: true,
            },
            longitude: {
                value: model?.longitude ?? "",
                isValid: true,
            },
            placeType: {
                value: model?.placeType ?? [],
                isValid: true,
            },
            rooms: {
                value: model?.room ?? [],
                isValid: true,
            },
            sameAs: {
                value: model?.sameAs ?? [],
                isValid: true,
            },
        },
        //Pass a set of rules to execute a valid response of an api request
        {
            displayResMessage: true,
            callbackFunction: (response) => {
                Router.push("/" + replacePathname(model.singleRoute.pathname, { slug: response.data.slug }));
            },
        }
    );

    //Function to submit the form
    const submitHandler = async (event) => {
        event.preventDefault();

        const formData = {
            data: {
                id: model._id,
                name: formState.inputs.name.value,
                placeType:
                    formState.inputs.placeType.value?.length > 0
                        ? formState.inputs.placeType.value.map((elem) => {
                              return elem.value;
                          })
                        : [],
                // rooms: formState.inputs.rooms.value.map(function (singleRoom) {
                //     return {
                //         name: singleRoom.value.name.value,
                //         description: singleRoom.value.description.value,
                //         shortDescription: singleRoom.value.shortDescription.value,
                //         placeId: model.id,
                //         location: { address: singleRoom.value.location.value },
                //         subMeta: { order: singleRoom.order },
                //     };
                // }),
                description: formState.inputs.description.value,
                shortDescription: formState.inputs.shortDescription.value,
                postalAddress: {
                    address: formState.inputs.address.value,
                    city: formState.inputs.city.value,
                    region: formState.inputs.region.value,
                    mrc: formState.inputs.mrc.value,
                    province: formState.inputs.province.value,
                    postalCode: formState.inputs.postalCode.value,
                    country: formState.inputs.country.value,
                },
                latitude: formState.inputs.latitude.value !== "" ? formState.inputs.latitude.value : "",
                longitude: formState.inputs.longitude.value !== "" ? formState.inputs.longitude.value : "",
                meta: getDefaultUpdateEntityMeta(auth.user, model.meta.requestedBy),
                sameAs: formState.inputs.sameAs.value.map(mapSingleUrl),
            },
        };

        if (_id !== undefined) {
            formData.data.id = _id;
            submitRequest(`/places/update`, "POST", JSON.stringify(formData));
        } else {
            submitRequest(`/places/create`, "POST", JSON.stringify(formData));
        }
    };

    const breadcrumbLabels = {
        contribuer: lang.menuContributeLabel,
        lieux: lang.Places,
        slug: model.name ?? "-",
    };

    const breadcrumbsRoutes = {
        route: model.singleEditRoute,
        labels: breadcrumbLabels,
    };

    const [breadCrumb, setBreadCrumb] = useState(breadcrumbsRoutes);
    useEffect(() => {
        setBreadCrumb(breadcrumbsRoutes);
    }, [model.title]);

    //Map setup section
    //Memoize props that are passed to the map
    const centerAt = useMemo(() => {
        return [model?.latitude, model?.longitude];
    }, []);

    const locationList = useMemo(() => {
        return [
            {
                name: model.name,
                postalAddress: model.postalAddress,
                latitude: model?.latitude,
                longitude: model?.longitude,
                slug: model.slug,
            },
        ];
    }, []);

    //Map update latitude and longitude
    const [latLng, setLatLng] = useState([model?.latitude ?? "", model?.longitude ?? ""]);
    useEffect(() => {
        formTools.inputHandler("latitude", latLng?.[0], true);
        formTools.inputHandler("longitude", latLng?.[1], true);
    }, [latLng]);

    const title = (
        <>
            <Input
                name="name"
                label={lang.name + lang.required}
                formClassName="discrete-without-focus form-text-white h2"
                validationRules={[{ name: "REQUIRED" }]}
                formTools={formTools}
            />
        </>
    );

    const ctaSection = (
        <SingleBaseCTA
            formTools={formTools}
            mainImage={currentMainImage}
            model={model}
            mainImageSetter={updateModelMainImage}
            saveEntityReminderModal={modalSaveEntityReminder}
            saveIntentionSetter={setSaveIntentionState}
        />
    );

    const header = (
        <SingleBaseHeader
            className={"mode-update"}
            title={title}
            subtitle={<div />}
            mainImage={currentMainImage}
            entity={model}
            mode={modes.CONTRIBUTING}
            ctaSection={ctaSection}
        />
    );

    const fullWidthContent = (
        <>
            <SingleInfo title={lang.about}>
                {/* Description */}
                <RichTextarea name="description" formTools={formTools} />
            </SingleInfo>
        </>
    );
    const contentColumnLeft = (
        <>
            <SingleInfo title="Coordonnées">
                {/* address */}
                <Input
                    className="mb-3"
                    name="address"
                    label={lang.address}
                    placeholder={lang.placeAddressPlaceholder}
                    formTools={formTools}
                />
                {/* city */}
                <Input
                    className="mb-3"
                    name="city"
                    label={lang.city}
                    placeholder={lang.placeCityPlaceholder}
                    formTools={formTools}
                />
                {/* postalCode */}
                <Input
                    className="mb-3"
                    name="postalCode"
                    label={lang.postalCode}
                    placeholder={lang.placePostalCodePlaceholder}
                    formTools={formTools}
                />
                {/* province */}
                <Input
                    className="mb-3"
                    name="province"
                    label={lang.province}
                    placeholder={lang.placeProvincePlaceholder}
                    formTools={formTools}
                />
                {/* country */}
                <Input
                    className="mb-3"
                    name="country"
                    label={lang.country}
                    placeholder={lang.placeCountryPlaceholder}
                    formTools={formTools}
                />
            </SingleInfo>

            {/* rooms */}
            {/* <SingleInfo title={lang.rooms}>
                <UpdateRooms parentEntity={props.data} formTools={formTools} name="rooms" />
            </SingleInfo> */}
        </>
    );

    /**
     * @type {(icon: HTMLElement) => void}
     */
    const resetLatLngIcon = (icon) => {
        icon.classList.add(styles.reset);
        setTimeout(() => icon.classList.remove(styles.reset), 500);
    };

    const contentColumnRight = (
        <SingleInfo title="Informations supplémentaires">
            {/* mrc */}
            <Input
                className="mb-3"
                name="mrc"
                label={lang.mrc}
                placeholder={lang.placeMrcPlaceholder}
                formTools={formTools}
            />
            {/* region */}
            <Input
                className="mb-3"
                name="region"
                label={lang.region}
                placeholder={lang.placeRegionPlaceholder}
                formTools={formTools}
            />

            {/* placeType */}
            <Select2
                name="placeType"
                label={lang.placeType}
                formTools={formTools}
                isMulti={true}
                fetch={"/taxonomies/placeType"}
                searchField={"name"}
                selectField={"name"}

                // NOTE : ajouter le create avec le modal dans une future version
                // creatable={true}
                // modalType={TYPE_TAXONOMY}
                // allowedCategories={["placeType"]}
            />

            <h3 className="mt-4 mb-3 fs-4 d-flex align-items-center">
                Position GPS
                <Button
                    className="ms-auto p-1 fs-5"
                    outline="danger"
                    title="Réinitialiser"
                    onClick={(e) => {
                        setLatLng(centerAt);
                        resetLatLngIcon(/** @type HTMLButtonElement */ (e.currentTarget).querySelector("i"));
                    }}
                >
                    <Icon iconName="undo-alt" className={`${styles["icon-rotate"]}`} />
                </Button>
            </h3>

            {/* latitude */}
            <Input
                className="mb-3"
                name="latitude"
                label={lang.latitude}
                placeholder={lang.placeLatitudePlaceholder}
                formTools={formTools}
                validationRules={[{ name: "IS_VALID_LATITUDE" }]}
            />
            {/* longitude */}
            <Input
                className="mb-3"
                name="longitude"
                label={lang.longitude}
                placeholder={lang.placeLongitudePlaceholder}
                formTools={formTools}
                validationRules={[{ name: "IS_VALID_LONGITUDE" }]}
            />

            <MapWrapper
                className=""
                height="300px"
                coordinatePopUp={true}
                locationList={locationList}
                centerAt={centerAt}
                setLatLng={setLatLng}
            />
        </SingleInfo>
    );
    {
        /*********** Footer section ***********/
    }
    const Footer = (
        <>
            <SingleInfo title={lang.seoSection}>
                <UpdateSameAs label={lang.sameAs} name="sameAs" parentEntity={model} formTools={formTools} />
                <ShortDescription formTools={formTools} name="shortDescription" model={model} />
            </SingleInfo>
            {(createdAt || updatedAt || meta) && (
                <SingleInfo title={lang.entityMetadata} className="pt-3">
                    {/*********** Entity data ***********/}
                    <SingleEntityMeta createdAt={createdAt} updatedAt={updatedAt} meta={meta} />
                </SingleInfo>
            )}
        </>
    );

    {
        /*********** Submit section ***********/
    }
    const SinglePageBottom = (
        <SubmitEntity
            submitHandler={() => {
                setSaveIntentionState(true);
                modalSaveEntityReminder.displayModal();
            }}
            formTools={formTools}
            singleLink={model.singleLink}
        />
    );

    return (
        <>
            <SingleBeforeUnloadReminder formTools={formTools} saveIntention={saveIntentionState} />
            <SingleBase
                breadCrumb={breadCrumb}
                header={header}
                fullWidthContent={fullWidthContent}
                contentColumnLeft={contentColumnLeft}
                contentColumnRight={contentColumnRight}
                singlePageBottom={SinglePageBottom}
                footer={Footer}
            />
            <modalSaveEntityReminder.Modal>
                <SingleSaveEntityReminder
                    submitHandler={submitHandler}
                    closeModal={() => {
                        modalSaveEntityReminder.closeModal();
                        setSaveIntentionState(false);
                    }}
                />
            </modalSaveEntityReminder.Modal>
        </>
    );
};
export default PlaceSingleEdit;
