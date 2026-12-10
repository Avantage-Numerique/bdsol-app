import styles from "./EntitySimple.module.scss";

export const SimpleTagList = (props) => {
    const { model } = props;

    if (!model.singleList) return <></>;

    /**
     * Defining the ContenDefault layout for the EntitySimple, TO be overwrite with Content.
     * @type {JSX.Element}
     */
    const maxWidthCaracters = 30;
    const totalTags = model.singleList?.length;
    let maxTags = 2;
    let restOfTags = totalTags - maxTags;
    let tagRenderedLength = -1;
    let totalCharacters = 0;

    return (
        <ul className={`d-flex mb-0 ${styles["simple-abstract__content__tagList"]} justify-content-center`}>
            {model.singleList.length > 0 &&
                model.singleList.map((tag, index) => {
                    let Tag;
                    if (index < maxTags) {
                        if (tag) {
                            totalCharacters += tag.length ?? 0;
                            Tag = (
                                <li key={`${tag}${index}`} title={tag} className="rounded bg-general-tag">
                                    {tag}
                                </li>
                            );
                        }
                    }
                    {
                        /* Check if the next elements with bust the maxWidthCaracters for length of the occupations/offers */
                    }
                    const nextIndex = index + 1;
                    const isLast = nextIndex >= model.singleList.length;
                    const nextTag = !isLast ? model.singleList[nextIndex] : null;
                    const willNextTotalCaractersTotalBust = totalCharacters + nextTag?.length >= maxWidthCaracters;

                    {
                        /* setup variable to avoid rendering all new tags if the lenght is too much. To optimize we need to use a loop for (in/of) and use break/continue. */
                    }
                    if (
                        (totalCharacters >= maxWidthCaracters || willNextTotalCaractersTotalBust) &&
                        tagRenderedLength === -1
                    ) {
                        maxTags = index;
                        restOfTags = totalTags - index - 1;
                        tagRenderedLength = index;
                    }
                    return Tag;
                })}
            {totalTags > maxTags && (
                <li
                    key={"tagListRest"}
                    title={`+${restOfTags}`}
                    className={`rounded bg-general-tag last-tag ${styles["last-tag"]}`}
                >
                    <span title={`+${restOfTags}`}>&hellip;</span>
                </li>
            )}
        </ul>
    );
};
