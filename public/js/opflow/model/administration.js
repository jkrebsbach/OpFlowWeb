define(['jquery', 'opflow/model/opflowxhr'], function ($, opflowXhr) {

    // Private members
    function administration() {
        return {
        };
    }

    // Public API
    return {

        /**
         * Returns an empty Administration object.
         * @return Administration
         */
        new: function () {
            return administration();
        },

        /**
         * Passes the Surgery object having the specified id to the success callback.
         * @param id
         * @param function successCallback
         */
        getImportTypes: function (successCallback) {
            opflowXhr.get(
                '/api/administration/importTypes',
                {
                },
                successCallback
            );
        },

        /**
         * Passes the Surgery object having the specified id to the success callback.
         * @param id
         * @param function successCallback
         */
        getImportDetails: function (importTypeId, successCallback) {
            opflowXhr.get(
                '/api/administration/importDetails',
                {
                    importTypeId: importTypeId
                },
                successCallback
            );
        },

        /**
         * Passes the Surgery object having the specified id to the success callback.
         * @param id
         * @param function successCallback
         */
        postFile: function (importTypeId, filePayload, successCallback) {
            opflowXhr.postFile(
                '/api/administration/importFile?' + $.param(
                    {
                        importTypeId: importTypeId
                    }),
                filePayload
                ,
                successCallback
            );
        }
    };
});