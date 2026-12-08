import { lang } from "@/src/common/Data/GlobalConstants";

import { Collapsible } from "@/src/common/Components/Collapsible/Collapsible";

import { ShortDescriptionDisplay } from "@/src/DataTypes/common/layouts/ShortDescription/ShortDescription";
import { KeywordsDisplay } from "@/src/DataTypes/common/layouts/Keywords/Keywords";
import Icon from "../../widgets/Icon/Icon";
import { useMessages } from "../../UserNotifications/Message/MessageProvider";
import { useState } from "react";
import SameAsDisplay from "@/src/DataTypes/common/layouts/SameAsViews/SameAsDisplay";

/**
 * @typedef {Object} SupererogatorySectionProps
 * @property {import('@/src/DataTypes/Entity/models/EntityModel').default} model
 */

/**
 *
 * @param {SupererogatorySectionProps} props
 * @returns
 */
export const SupererogatorySection = (props) => {
    const { model } = props;

    return (
        <>
            <Collapsible
                label="Afficher"
                keyId={"supererogatorySection"}
                title={lang.seoSection}
                NAMessage="Rien à signaler!"
                show={false}
                outline={true}
            >
                <SameAsDisplay title={lang.sameAs} urls={model?.sameAs} />

                {(model.shortDescription || model._generated?.shortDescription) && (
                    <ShortDescriptionDisplay model={model} />
                )}
                {model.keywords && <KeywordsDisplay keywords={model.keywords} />}
                {model._jsonld && <JSONLDDisplay model={model} />}
            </Collapsible>
        </>
    );
};

/**
 * Component to display JSONLD in supererogatory
 *
 * @param {SupererogatorySectionProps} props
 * @returns
 */
const JSONLDDisplay = (props) => {
    const { model } = props;

    let [copied, setCopied] = useState(false);
    let [copiedTimer, setCopiedTimer] = useState();

    const hintCopied = () => {
        copiedTimer && clearTimeout(copiedTimer);
        setCopied(true);

        setCopiedTimer(
            setTimeout(() => {
                setCopied(false);
            }, 1500)
        );
    };

    const msg = useMessages();

    return (
        <div className="position-relative">
            <strong>{lang.jsonldContentTitle} :</strong>

            <button
                className="btn btn-outline-primary position-absolute top-0 end-0"
                onClick={async () => {
                    await navigator.clipboard.writeText(JSON.stringify(model._jsonld));

                    msg.addMessage({
                        text: "Données structurées copiées!",
                    });

                    hintCopied();
                }}
            >
                Copier JSON+LD <Icon iconName={copied ? "check" : "copy"} />
            </button>

            <details>
                <summary>JSON+LD</summary>
                <div class="alert alert-warning mt-2" role="alert">
                    <strong>Attention - URI provisoire</strong>
                    <p class="mb-0">
                        Les identifiants uniques pérennes (URI au format <em>&quot;http://avnu.ca/entity/42&quot;</em>)
                        actuellement définis dans le JSON-LD correspondent à une version expérimentale du modèle
                        d&apos;URI. Elles ne doivent donc pas être utiilisées comme valeurs <code>sameAs</code> pour le
                        moment.
                    </p>
                </div>
                {model._jsonld && <pre>{JSON.stringify(model._jsonld, null, 2).replace(/</g, "\\u003c")}</pre>}
            </details>
        </div>
    );
};
