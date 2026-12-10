import React from "react";

/***  Local styling ***/
import styles from "./PlaceSimple.module.scss";
import EntitySimple from "@/DataTypes/common/layouts/EntitySimple/EntitySimple";
import { SimpleTagList } from "@/src/DataTypes/common/layouts/EntitySimple/SimpleTagList";

const PlaceSimple = ({ model }) => {
    const BottomLineContent = () => {
        let bottomTextLine1 = "";
        let bottomTextLine2 = "";
        if (model?.postalAddress?.address) {
            bottomTextLine1 = model.postalAddress.address;
            if (model?.postalAddress?.city) {
                bottomTextLine1 += ", ";
                bottomTextLine2 = model.postalAddress.city;
            }
        }

        return (
            <div className="d-flex flex-column pt-3 gap-3">
                <SimpleTagList model={model} />

                <div className="mt-auto text-dark-lighter">
                    <p className="m-0">{bottomTextLine1}</p>
                    {bottomTextLine2 && <p className="m-0">{bottomTextLine2}</p>}
                </div>
            </div>
        );
    };

    return <EntitySimple model={model} className={`${styles["place-simple"]}`} BottomLineContent={BottomLineContent} />;
};

export default PlaceSimple;
