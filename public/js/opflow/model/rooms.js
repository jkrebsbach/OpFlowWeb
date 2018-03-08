define(['jquery', 'opflow/model/opflowxhr'], function($, opflowXhr) {

    // Private members
    function room() {
        return {
            RoomID: null,
            ProviderID: null,
            LocationID: null,
            RoomType: null,
            RoomDescription: null
        };
    }

    // Public API
    return {

        /**
         * Returns an empty Room object.
         * @return Card
         */
        new: function() {
            return room();
        },

        /**
         * Passes an array of Room objects to the success callback.
         * @param function successCallback
         */
        find: function(successCallback) {

            // TODO: Remove hard-coded value for locationId

            opflowXhr.get(
                '/api/Room',
                {
                    locationId: 1
                },
                successCallback
            );
        },

        /**
         * Passes the Room object having the specified id to the success callback.
         * The API returns an array containing a single element.
         * @param id
         * @param function successCallback
         */
        get: function(id, successCallback) {

            // TODO: Remove hard-coded value for locationId

            opflowXhr.get(
                '/api/Room',
                {
                    roomId: id,
                    locationId: 1
                },
                successCallback
            );
        },

        /**
         * Saves the provided Room object.  If id is provided, updates; otherwise creates new.
         * @param cardObject
         * @param function successCallback
         */
        save: function(cardObject, successCallback) {

        },

        /**
         * Deletes the Room having the specified id and calls the success callback.
         * @param id
         * @param function successCallback
         */
        delete: function(id, successCallback) {

        }
    };
});