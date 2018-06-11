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
         * Creates a new bundle object.
         * @param flowObject
         * @param function successCallback
         */
        create: function (bundleObject, successCallback) {
            opflowXhr.post(
                '/api/bundle',
                bundleObject,
                successCallback
            );
        },

        /**
         * Updates an existing bundle.  
         * @param flowId
         * @param flowObject
         * @param successCallback
         */
        save: function (bundleId, bundleObject, successCallback) {
            opflowXhr.put(
                '/api/bundle/' + bundleId,
                bundleObject,
                successCallback
            );
        },

        /**
         * Deletes the bundle having the specified id and calls the success callback.
         * @param id
         * @param function successCallback
         */
        delete: function (id, successCallback) {
            opflowXhr.delete(
                '/api/bundle/' + id,
                {},
                successCallback
            );
        }
    };
});