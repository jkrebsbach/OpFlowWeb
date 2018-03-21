define(['jquery', 'opflow/model/opflowxhr'], function($, opflowXhr) {

    // Private members
    function bundle() {
        return {
            bundleID: null,
            BundleDescription: null
        };
    }

    // Public API
    return {

        /**
         * Returns an empty Bundle object.
         * @return Card
         */
        new: function() {
            return bundle();
        },

        /**
         * Passes a list of bundles belonging to the specified specialtyId to the success callback.
         * @param specialtyId
         * @param successCallback
         */
        findBySpecialtyId: function(specialtyId, successCallback) {
            opflowXhr.get(
                '/api/Bundle',
                {
                    specialtyId: specialtyId
                },
                successCallback
            );
        },

        /**
         * Passes a list of bundles belonging to the specified specialtyId to the success callback.
         * @param specialtyId
         * @param successCallback
         */
        getProcedures: function (bundleId, successCallback) {
            opflowXhr.get(
                '/api/Bundle/Procedures',
                {
                    bundleId: bundleId
                },
                successCallback
            );
        }
    };
});