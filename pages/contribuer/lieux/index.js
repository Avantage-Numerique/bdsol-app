import { useState } from "react";

//Component
import PlaceSingleEdit from "@/src/DataTypes/Place/components/layouts/single/PlaceSingleEdit";
import Spinner from "@/src/common/widgets/spinner/Spinner";

//Utils
import { sessionContextInjector } from "@/auth/session/handlers/withSession";
import { ssrCanAccess } from "@/auth/permissions/ssrCanAccess";

const PlaceSingleEditPage = (props) => {
    const [isLoading, setIsLoading] = useState(false);

    return (
        <div className="container">
            {/* Empty single edit in the background */}
            <PlaceSingleEdit data={{}} />

            {/* Loading state while waiting for rederection */}
            {isLoading && <Spinner fixed />}
        </div>
    );
};

export const getServerSideProps = sessionContextInjector(ssrCanAccess);

export default PlaceSingleEditPage;
