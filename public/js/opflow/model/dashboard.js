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
         * Passes the Surgery object having the specified id to the success callback.
         * @param id
         * @param function successCallback
         */
        get: function (id, successCallback) {
            opflowXhr.get(
                '/api/Surgery',
                {
                    surgeryId: id
                },
                successCallback
            );
        }
    };
});
