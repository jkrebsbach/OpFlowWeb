define(['jquery', 'opflow/model/opflowxhr'], function($, opflowXhr) {

    // Private members
    function card() {
        return {
            CardId: null,
            ProcedureID: null,
            SpecialtyID: null,
            ProcedureDescription: null,
            CardDescription: null
        };
    }

    // Public API
    return {

        /**
         * Returns an empty Card object.
         * @return Card
         */
        new: function() {
            return card();
        },

        /**
         * Passes an array of Card objects to the success callback.
         * @param function successCallback
         */
        find: function(successCallback) {
            opflowXhr.get(
                '/api/card/list',
                {
                    userId: 1,
                    providerId: 1,
                    locationId: 1
                },
                successCallback
            );
        },

        /**
         * Passes the Card object having the specified id to the success callback.
         * @param id
         * @param function successCallback
         */
        get: function(id, successCallback) {
            opflowXhr.get(
                '/api/card',
                {
                    cardID: id,
                    providerId: 1,
                    locationId: 1
                },
                successCallback
            );
        },

        /**
         * Pass a list of surgery items for the card to the success callback
         * @param id
         * @param successCallback
         */
        getSurgeryItems: function(id, successCallback) {
            opflowXhr.get(
                '/api/card/surgery',
                {
                    cardId: id,
                    providerId: 1,
                    locationId: 1
                },
                successCallback
            );
        },

        /**
         * Pass a list of users assigned to the card to the success callback
         * @param cardId
         * @param providerId
         * @param locationId
         * @param typeId
         * @param successCallback
         */
        getUsers: function(cardId, providerId, locationId, typeId, successCallback) {
            opflowXhr.get(
                '/api/card/users',
                {
                    cardId: cardId,
                    providerId: providerId,
                    locationId: locationId,
                    typeId: typeId
                },
                successCallback
            );
        },


        getBundleDefault: function (bundleId, successCallback) {
            opflowXhr.get(
                '/api/card/bundledefault',
                {
                    bundleId: bundleId
                },
                successCallback
            );
        },

        getPulled: function(id, successCallback) {
            opflowXhr.get(
                '/api/card/pulled',
                {
                    surgeryId: id,
                    providerId: 1,
                    locationId: 1
                },
                successCallback
            );
        },

        /**
         * Saves the provided card object.  If id is provided, updates; otherwise creates new.
         * @param cardObject
         * @param function successCallback
         */
        save: function(cardObject, successCallback) {

        },

        /**
         * Deletes the card having the specified id and calls the success callback.
         * @param id
         * @param function successCallback
         */
        delete: function(id, successCallback) {

        }
    };
});