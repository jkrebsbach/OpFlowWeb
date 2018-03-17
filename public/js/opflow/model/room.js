define(['jquery', 'opflow/model/opflowxhr'], function ($, opflowXhr) {

    // Private members
    function room() {
        return {
        };
    }

    // Public API
    return {

        /**
         * Returns an empty Room object.
         * @return Card
         */
        new: function () {
            return room();
        },

        /**
         * Passes an array of Surgery objects to the success callback.
         * @param function successCallback
         */
        find: function (successCallback) {

        },

        /**
         * Passes the Room object having the specified id to the success callback.
         * @param id
         * @param function successCallback
         */
        get: function (successCallback) {
            opflowXhr.get(
                '/api/room',
                {
                },
                successCallback
            );
        }
    };
});