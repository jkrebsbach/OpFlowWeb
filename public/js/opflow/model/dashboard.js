define(['jquery', 'opflow/model/opflowxhr'], function ($, opflowXhr) {

    // Private members
    function surgery() {
        return {
        };
    }

    // Public API
    return {

        /**
         * Returns an empty Surgery object.
         * @return Card
         */
        new: function () {
            return surgery();
        },

        /**
         * Passes an array of Surgery objects to the success callback.
         * @param function successCallback
         */
        find: function (successCallback) {

        },

        /**
         * Finish the surgery
         */
        updateHeaderCounts: function (surgeryId, sharpCount, needleCount, lapCount, specimenCount, successCallback) {
            opflowXhr.post(
                '/api/surgery/updateCounts?' + $.param(
                    {
                        surgeryId: surgeryId,
                        sharpCount: sharpCount,
                        needleCount: needleCount,
                        lapCount: lapCount,
                        specimenCount: specimenCount
                    }
                ),
                {},
                successCallback
            );
        },

        notifyAdministrator: function (surgeryId, successCallback) {
            opflowXhr.post(
                '/api/surgery/notifyAdministrator?' + $.param(
                    {
                        surgeryId: surgeryId
                    }
                ),
                {
                },
                successCallback
            );
        }
    };
});
