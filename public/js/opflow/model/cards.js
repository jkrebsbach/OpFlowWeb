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
         * Passes an array of Card objects valid for the specified surgery to the success callback function.
         * The API returns the currently selected card for the surgery first, followed by the others.
         * @param successCallback
         */
        findBySurgery: function(surgeryId, successCallback) {
            opflowXhr.get(
                '/api/surgery/cards',
                {
                    surgeryId: surgeryId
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
                    cardID: id
                },
                successCallback
            );
        },

        /**
         * Pass a list of items for the card to the success callback
         * @param id
         * @param successCallback
         */
        getCardItems: function(cardId, successCallback) {
            opflowXhr.get(
                '/api/card/carditems',
                {
                    cardId: cardId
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
                    surgeryId: id
                },
                successCallback
            );
        },

        /**
         * Assign a flow to this card.
         * @param cardId
         * @param flowId
         * @param successCallback
         */
        assignFlow: function(cardId, flowId, successCallback)
        {
            opflowXhr.post(
                '/api/card/assignFlow?' + $.param(
                    {
                        cardId: cardId,
                        flowId: flowId
                    }),
                {},
                successCallback
            );
        },

        /**
         * Creates a new card object.
         * @param cardObject
         * @param function successCallback
         */
        save: function(cardObject, successCallback) {
            opflowXhr.post(
                '/api/Card',
                cardObject,
                successCallback
            );
        },

        /**
         * Updates an existing card.  Include cardID as a property of the cardObject.
         * @param cardId
         * @param cardObject
         * @param successCallback
         */
        update: function(cardId, cardObject, successCallback) {
            opflowXhr.put(
                '/api/Card/' + cardId,
                cardObject,
                successCallback
            );
        },

        /**
         * Updates the open and hold quantities for the specified card item on the specified card.
         * @param cardId
         * @param itemId
         * @param openQuantity
         * @param holdQuantity
         * @param successCallback
         */
        updateQuantity: function(cardId, itemId, openQuantity, holdQuantity, successCallback) {
            opflowXhr.put(
                '/api/card/updateQuantity?cardId=' + cardId,
                {
                    ItemID: itemId,
                    OpenQty: openQuantity,
                    HoldQty: holdQuantity
                },
                successCallback
            );
        },

        /**
         * Adds the specified user to the specified card.
         * @param cardId
         * @param userId
         * @param successCallback
         */
        addUser: function(cardId, userId, successCallback) {
            opflowXhr.post(
                '/api/card/cardUsers?cardId=' + cardId + '&userId=' + userId,
                {},
                successCallback
            )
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