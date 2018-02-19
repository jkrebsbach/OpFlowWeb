define(['jquery', 'opflow/model/opflowxhr'], function($, opflowXhr) {

    // Private members
    function flow() {
        return {
        };
    }

    // Public API
    return {

        /**
         * Returns an empty Flow object.
         * @return Card
         */
        new: function() {
            return flow();
        },

        /**
         * Passes an array of Flow objects to the success callback.
         * @param function successCallback
         */
        find: function(successCallback) {

            // TODO: Implement this method.  Currently unmapped.

//            opflowXhr.get(
//                '/api/Room',
//                {
//                    locationId: 1
//                },
//                successCallback
//            );

            successCallback();
        },

        /**
         * Passes the Flow object having the specified id to the success callback.
         * @param id
         * @param function successCallback
         */
        get: function(id, successCallback) {

        },

        /**
         * Saves the provided Flow object.  If id is provided, updates; otherwise creates new.
         * @param cardObject
         * @param function successCallback
         */
        save: function(cardObject, successCallback) {

        },

        /**
         * Deletes the Flow having the specified id and calls the success callback.
         * @param id
         * @param function successCallback
         */
        delete: function(id, successCallback) {

        }
    };
});